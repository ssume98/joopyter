package shop.joopyter.blog.github;

import java.time.Instant;

/**
 * GET /api/github/repos 응답 항목.
 * GitHub 응답 형식(html_url 등)이 바뀌어도 프론트엔드에 영향이 없도록 따로 둡니다.
 *
 * @param fullName 소유자까지 포함한 이름 (예: team-sweethan/DonWorry). 팀 저장소인지 보여줄 때 사용
 */
public record GitHubRepoResponse(
        String name,
        String fullName,
        String description,
        String language,
        String url,
        int stars,
        Instant pushedAt
) {

    public static GitHubRepoResponse from(GitHubRepo repo) {
        return new GitHubRepoResponse(
                repo.name(),
                repo.fullName(),
                repo.description(),
                repo.language(),
                repo.htmlUrl(),
                repo.stars(),
                repo.pushedAt()
        );
    }
}
