package shop.joopyter.blog.profile;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * 메인 페이지에 보여줄 소개 정보. profile.yml 의 site.* 값이 들어옵니다.
 */
@ConfigurationProperties(prefix = "site")
public record SiteProfile(
        String name,
        String headline,
        String intro,
        String email,
        String githubUsername,
        List<String> githubRepos,
        String image,
        List<Experience> experiences,
        List<StackGroup> stacks,
        List<Project> projects,
        List<Credential> certifications,
        List<Credential> awards
) {

    public SiteProfile {
        githubRepos = githubRepos == null ? List.of() : List.copyOf(githubRepos);
        experiences = experiences == null ? List.of() : List.copyOf(experiences);
        stacks = stacks == null ? List.of() : List.copyOf(stacks);
        projects = projects == null ? List.of() : List.copyOf(projects);
        certifications = certifications == null ? List.of() : List.copyOf(certifications);
        awards = awards == null ? List.of() : List.copyOf(awards);
    }

    public boolean hasEmail() {
        return email != null && !email.isBlank();
    }

    public boolean hasGithub() {
        return githubUsername != null && !githubUsername.isBlank();
    }

    public boolean hasImage() {
        return image != null && !image.isBlank();
    }

    public String githubUrl() {
        return hasGithub() ? "https://github.com/" + githubUsername : null;
    }

/**
     * 경력 · 교육 타임라인 한 칸. 예) 2022.09 ~ 2022.12 / (주)인타운 / SI 사업부 개발팀 인턴 / 경력
     *
     * @param type    경력, 교육, 학력 처럼 칸 옆에 붙는 짧은 분류
     * @param details 한 줄씩 보여 줄 설명
     */
    public record Experience(String period, String organization, String role, String type, List<String> details) {
        public Experience {
            details = details == null ? List.of() : List.copyOf(details);
        }
    }

    public record StackGroup(String category, List<String> items, String example) {
        public StackGroup {
            items = items == null ? List.of() : List.copyOf(items);
        }
    }

    /**
     * @param slug 상세 페이지 주소에 쓰는 영문 이름 (/projects/{slug}). 상세 글은 resources/projects/{slug}.md
     * @param url  코드 저장소 주소 (GitHub)
     * @param demo 실제로 접속해 볼 수 있는 배포 사이트 주소 (없으면 비워 둠)
     */
    public record Project(String slug, String name, String period, String summary, List<String> tech, String url, String demo) {
        public Project {
            tech = tech == null ? List.of() : List.copyOf(tech);
        }

        public boolean hasUrl() {
            return url != null && !url.isBlank();
        }

        public boolean hasSlug() {
            return slug != null && !slug.isBlank();
        }

        public boolean hasDemo() {
            return demo != null && !demo.isBlank();
        }
    }

    /** 자격증·수상 한 줄. 예) SQLD / 한국데이터산업진흥원 / 2026.06 */
    public record Credential(String name, String issuer, String date) {
    }
}
