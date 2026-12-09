package shop.joopyter.blog.github;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;

/**
 * GitHub API(/users/{username}/repos, /repos/{owner}/{repo}) 응답 중 필요한 값만 받는 외부 API 모델.
 * 우리 API 응답으로는 GitHubRepoResponse 로 바꿔서 내보냅니다.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record GitHubRepo(
        String name,
        @JsonProperty("full_name") String fullName,
        String description,
        String language,
        @JsonProperty("html_url") String htmlUrl,
        @JsonProperty("stargazers_count") int stars,
        @JsonProperty("pushed_at") Instant pushedAt,
        boolean fork
) {
}
