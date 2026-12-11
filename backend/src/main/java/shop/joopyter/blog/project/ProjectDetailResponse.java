package shop.joopyter.blog.project;

import shop.joopyter.blog.profile.SiteProfile;

import java.util.List;

/** GET /api/projects/{slug} 응답. 비어 있는 링크는 null 로 내려 줍니다. */
public record ProjectDetailResponse(
        String slug,
        String name,
        String period,
        String summary,
        List<String> tech,
        String url,
        String demo,
        String contentHtml
) {

    static ProjectDetailResponse from(ProjectDetailService.ProjectDetail detail) {
        SiteProfile.Project project = detail.project();
        return new ProjectDetailResponse(
                project.slug(),
                project.name(),
                project.period(),
                project.summary(),
                project.tech(),
                project.hasUrl() ? project.url() : null,
                project.hasDemo() ? project.demo() : null,
                detail.contentHtml()
        );
    }
}
