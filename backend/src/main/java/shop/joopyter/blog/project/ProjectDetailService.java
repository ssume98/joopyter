package shop.joopyter.blog.project;

import org.commonmark.Extension;
import org.commonmark.ext.gfm.tables.TablesExtension;
import org.commonmark.node.Link;
import org.commonmark.parser.Parser;
import org.commonmark.renderer.html.HtmlRenderer;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import shop.joopyter.blog.profile.SiteProfile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * 프로젝트 상세 글.
 * <p>
 * profile.yml 의 프로젝트마다 {@code resources/projects/{slug}.md} 가 있으면 그 글을 HTML 로 바꿔 둡니다.
 * 글은 배포할 때만 바뀌므로 앱이 시작될 때 한 번만 변환합니다.
 */
@Service
public class ProjectDetailService {

    private static final List<Extension> EXTENSIONS = List.of(TablesExtension.create());

    private final Map<String, ProjectDetail> details;

    public ProjectDetailService(SiteProfile profile) {
        Parser parser = Parser.builder().extensions(EXTENSIONS).build();
        HtmlRenderer renderer = HtmlRenderer.builder()
                .extensions(EXTENSIONS)
                // 글 안의 HTML 태그는 글자로 보여 주고, javascript: 같은 위험한 링크는 막습니다
                .escapeHtml(true)
                .sanitizeUrls(true)
                // 바깥 사이트 링크는 새 탭으로
                .attributeProviderFactory(context -> (node, tagName, attributes) -> {
                    if (node instanceof Link link && link.getDestination().startsWith("http")) {
                        attributes.put("target", "_blank");
                        attributes.put("rel", "noopener noreferrer");
                    }
                })
                .build();

        Map<String, ProjectDetail> loaded = new LinkedHashMap<>();
        for (SiteProfile.Project project : profile.projects()) {
            if (!project.hasSlug()) {
                continue;
            }
            readMarkdown(project.slug())
                    .map(markdown -> renderer.render(parser.parse(markdown)))
                    .ifPresent(html -> loaded.put(project.slug(), new ProjectDetail(project, html)));
        }
        this.details = Map.copyOf(loaded);
    }

    /** 상세 글이 있는 프로젝트인지 (카드에서 상세 페이지로 이어 줄지 정할 때 사용) */
    public boolean hasDetail(String slug) {
        return slug != null && details.containsKey(slug);
    }

    /** 주소의 slug 는 profile.yml 에 있는 값과 정확히 같을 때만 찾습니다 (파일 경로로 직접 쓰지 않음) */
    public Optional<ProjectDetail> find(String slug) {
        return Optional.ofNullable(details.get(slug));
    }

    private static Optional<String> readMarkdown(String slug) {
        ClassPathResource resource = new ClassPathResource("projects/" + slug + ".md");
        if (!resource.exists()) {
            return Optional.empty();
        }
        try {
            return Optional.of(resource.getContentAsString(StandardCharsets.UTF_8));
        } catch (IOException e) {
            throw new UncheckedIOException("프로젝트 상세 글을 읽지 못했습니다: " + slug, e);
        }
    }

    public record ProjectDetail(SiteProfile.Project project, String contentHtml) {
    }
}
