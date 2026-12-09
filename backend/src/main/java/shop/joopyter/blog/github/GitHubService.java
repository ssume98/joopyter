package shop.joopyter.blog.github;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.function.Supplier;
import java.util.regex.Pattern;

/**
 * GitHub 공개 API에서 저장소 정보를 가져옵니다.
 *
 * <ul>
 *   <li>{@link #featuredRepos}: profile.yml 에 골라 둔 저장소(팀 저장소 포함)를 그 순서대로</li>
 *   <li>{@link #recentRepos}: 고른 게 없을 때, 내 계정에서 최근에 작업한 저장소</li>
 *   <li>비로그인 호출은 시간당 60회로 제한되므로, 결과를 일정 시간 메모리에 캐시합니다.</li>
 *   <li>GitHub 장애나 네트워크 오류가 나도 메인 페이지는 떠야 하므로,
 *       예외를 던지지 않고 마지막으로 성공한 결과(없으면 빈 목록)를 돌려줍니다.</li>
 * </ul>
 */
@Service
public class GitHubService {

    private static final Logger log = LoggerFactory.getLogger(GitHubService.class);
    private static final Duration CACHE_TTL = Duration.ofMinutes(30);
    private static final int MAX_REPOS = 6;
    /** owner/repo 형식만 허용 (설정 실수로 이상한 경로를 호출하지 않도록) */
    private static final Pattern FULL_NAME = Pattern.compile("[A-Za-z0-9-]+/[A-Za-z0-9._-]+");

    private final RestClient restClient;
    private final Clock clock;

    private volatile Cached cached;

    @Autowired
    public GitHubService(@Value("${github.token:}") String token) {
        this(defaultBuilder(token), Clock.systemUTC());
    }

    GitHubService(RestClient.Builder builder, Clock clock) {
        this.restClient = builder.baseUrl("https://api.github.com").build();
        this.clock = clock;
    }

    /** 내 계정에서 최근에 push 한 저장소 (포크 제외) */
    public List<GitHubRepo> recentRepos(String username) {
        if (username == null || username.isBlank()) {
            return List.of();
        }
        return cachedOrFetch("recent:" + username, () -> fetchRecent(username));
    }

    /** 골라 둔 저장소를 적은 순서대로. 하나라도 실패하면 이번 결과는 쓰지 않고 마지막 성공 결과를 씁니다. */
    public List<GitHubRepo> featuredRepos(List<String> fullNames) {
        List<String> valid = fullNames == null ? List.of() : fullNames.stream()
                .filter(name -> name != null && FULL_NAME.matcher(name).matches())
                .limit(MAX_REPOS)
                .toList();
        if (valid.isEmpty()) {
            return List.of();
        }
        return cachedOrFetch("featured:" + String.join(",", valid), () -> fetchFeatured(valid));
    }

    private List<GitHubRepo> cachedOrFetch(String key, Supplier<List<GitHubRepo>> fetcher) {
        Cached snapshot = this.cached;
        Instant now = clock.instant();
        boolean sameKey = snapshot != null && snapshot.key().equals(key);
        if (sameKey && now.isBefore(snapshot.expiresAt())) {
            return snapshot.repos();
        }

        try {
            List<GitHubRepo> repos = fetcher.get();
            this.cached = new Cached(key, repos, now.plus(CACHE_TTL));
            return repos;
        } catch (RestClientException e) {
            log.warn("GitHub 저장소 조회 실패 ({}): {}", key, e.getMessage());
            return sameKey ? snapshot.repos() : List.of();
        }
    }

    private List<GitHubRepo> fetchRecent(String username) {
        List<GitHubRepo> body = restClient.get()
                .uri("/users/{username}/repos?sort=pushed&per_page=30&type=owner", username)
                .retrieve()
                .body(new ParameterizedTypeReference<>() {
                });

        if (body == null) {
            return List.of();
        }
        return body.stream()
                .filter(repo -> !repo.fork())
                .sorted(Comparator.comparing(GitHubRepo::pushedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(MAX_REPOS)
                .toList();
    }

    private List<GitHubRepo> fetchFeatured(List<String> fullNames) {
        List<GitHubRepo> repos = new ArrayList<>();
        for (String fullName : fullNames) {
            String[] parts = fullName.split("/", 2);
            GitHubRepo repo = restClient.get()
                    .uri("/repos/{owner}/{repo}", parts[0], parts[1])
                    .retrieve()
                    .body(GitHubRepo.class);
            if (repo != null) {
                repos.add(repo);
            }
        }
        return List.copyOf(repos);
    }

    private static RestClient.Builder defaultBuilder(String token) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(3));
        factory.setReadTimeout(Duration.ofSeconds(3));

        RestClient.Builder builder = RestClient.builder()
                .requestFactory(factory)
                .defaultHeader("Accept", "application/vnd.github+json")
                .defaultHeader("X-GitHub-Api-Version", "2022-11-28");
        if (token != null && !token.isBlank()) {
            // 토큰이 있으면 호출 한도가 시간당 5,000회로 늘어납니다. (환경변수 GITHUB_TOKEN)
            builder.defaultHeader("Authorization", "Bearer " + token);
        }
        return builder;
    }

    private record Cached(String key, List<GitHubRepo> repos, Instant expiresAt) {
    }
}
