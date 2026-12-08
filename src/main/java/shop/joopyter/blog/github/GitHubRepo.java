package shop.joopyter.blog.github;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

/**
 * GitHub API(/users/{username}/repos) 응답 중 화면에 필요한 값만 담습니다.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record GitHubRepo(
        String name,
        String description,
        String language,
        @JsonProperty("html_url") String htmlUrl,
        @JsonProperty("stargazers_count") int stars,
        @JsonProperty("pushed_at") Instant pushedAt,
        boolean fork
) {

    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");

    /** 화면 표시용: 마지막 push 날짜 (한국 시간 기준) */
    public LocalDate pushedDate() {
        return pushedAt == null ? null : LocalDate.ofInstant(pushedAt, SEOUL);
    }
}
