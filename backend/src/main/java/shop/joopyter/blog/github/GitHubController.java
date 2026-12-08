package shop.joopyter.blog.github;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import shop.joopyter.blog.profile.SiteProfile;

import java.util.List;

@RestController
@RequestMapping("/api/github")
public class GitHubController {

    private final SiteProfile profile;
    private final GitHubService gitHubService;

    public GitHubController(SiteProfile profile, GitHubService gitHubService) {
        this.profile = profile;
        this.gitHubService = gitHubService;
    }

    /**
     * 사이트 주인의 최근 GitHub 저장소.
     * 조회할 아이디는 서버 설정(profile.yml)으로만 정합니다.
     * 요청 파라미터로 받으면 남의 아이디로 이 서버를 GitHub 조회 대리인처럼 쓸 수 있기 때문입니다.
     */
    @GetMapping("/repos")
    public List<GitHubRepoResponse> recentRepos() {
        return gitHubService.recentRepos(profile.githubUsername()).stream()
                .map(GitHubRepoResponse::from)
                .toList();
    }
}
