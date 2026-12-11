package shop.joopyter.blog.profile;

import java.util.List;
import java.util.function.Predicate;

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
        String imageUrl,
        List<SiteProfile.Experience> experiences,
        List<SiteProfile.StackGroup> stacks,
        List<ProjectResponse> projects,
        List<SiteProfile.Credential> certifications,
        List<SiteProfile.Credential> awards
) {

    /**
     * @param hasDetail 프로젝트 slug 를 받아 상세 글이 있는지 알려 주는 함수
     */
    public static ProfileResponse from(SiteProfile profile, Predicate<String> hasDetail) {
        return new ProfileResponse(
                profile.name(),
                profile.headline(),
                profile.intro(),
                profile.hasEmail() ? profile.email() : null,
                profile.githubUrl(),
                profile.hasImage() ? profile.image() : null,
                profile.experiences(),
                profile.stacks(),
                profile.projects().stream().map(p -> ProjectResponse.from(p, hasDetail.test(p.slug()))).toList(),
                profile.certifications(),
                profile.awards()
        );
    }

    /** @param hasDetail 상세 페이지(/projects/{slug})가 있으면 true */
    public record ProjectResponse(String slug, String name, String period, String summary, List<String> tech,
                                  String url, String demo, boolean hasDetail) {

        static ProjectResponse from(SiteProfile.Project project, boolean hasDetail) {
            return new ProjectResponse(
                    project.hasSlug() ? project.slug() : null,
                    project.name(),
                    project.period(),
                    project.summary(),
                    project.tech(),
                    project.hasUrl() ? project.url() : null,
                    project.hasDemo() ? project.demo() : null,
                    hasDetail
            );
        }
    }
}
