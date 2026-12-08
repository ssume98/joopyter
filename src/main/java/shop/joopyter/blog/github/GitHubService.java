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
import java.util.Comparator;
import java.util.List;

/**
 * GitHub 공개 API에서 최근에 작업한 저장소 목록을 가져옵니다.
 *
 * <ul>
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

    public List<GitHubRepo> recentRepos(String username) {
        if (username == null || username.isBlank()) {
            return List.of();
        }

        Cached snapshot = this.cached;
        Instant now = clock.instant();
        if (snapshot != null && snapshot.username().equals(username) && now.isBefore(snapshot.expiresAt())) {
            return snapshot.repos();
        }

        try {
            List<GitHubRepo> repos = fetch(username);
            this.cached = new Cached(username, repos, now.plus(CACHE_TTL));
            return repos;
        } catch (RestClientException e) {
            log.warn("GitHub 저장소 조회 실패 (username={}): {}", username, e.getMessage());
            boolean sameUser = snapshot != null && snapshot.username().equals(username);
            return sameUser ? snapshot.repos() : List.of();
        }
    }

    private List<GitHubRepo> fetch(String username) {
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

    private record Cached(String username, List<GitHubRepo> repos, Instant expiresAt) {
    }
}
