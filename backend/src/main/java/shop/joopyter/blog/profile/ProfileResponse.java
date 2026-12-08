package shop.joopyter.blog.profile;

import java.util.List;

/**
 * GET /api/profile 응답. 비어 있는 값(email 등)은 null 로 내려서
 * 프론트엔드가 "있으면 보여주고 없으면 숨기기"만 하면 되게 합니다.
 */
public record ProfileResponse(
        String name,
        String headline,
        String intro,
        String email,
        String githubUrl,
        List<SiteProfile.StackGroup> stacks,
        List<ProjectResponse> projects
) {

    public static ProfileResponse from(SiteProfile profile) {
        return new ProfileResponse(
                profile.name(),
                profile.headline(),
                profile.intro(),
                profile.hasEmail() ? profile.email() : null,
                profile.githubUrl(),
                profile.stacks(),
                profile.projects().stream().map(ProjectResponse::from).toList()
        );
    }

    public record ProjectResponse(String name, String period, String summary, List<String> tech, String url) {

        static ProjectResponse from(SiteProfile.Project project) {
            return new ProjectResponse(
                    project.name(),
                    project.period(),
                    project.summary(),
                    project.tech(),
                    project.hasUrl() ? project.url() : null
            );
        }
    }
}
