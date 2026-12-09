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
     * 메인에 보여줄 GitHub 저장소.
     * profile.yml 의 github-repos 에 골라 둔 저장소가 있으면 그것을, 없으면 내 계정의 최근 저장소를 돌려줍니다.
     * 조회 대상은 서버 설정으로만 정합니다. 요청 파라미터로 받으면
     * 남의 저장소를 이 서버를 통해 조회하는 대리인처럼 쓸 수 있기 때문입니다.
     */
    @GetMapping("/repos")
    public List<GitHubRepoResponse> repos() {
        List<GitHubRepo> repos = profile.githubRepos().isEmpty()
                ? gitHubService.recentRepos(profile.githubUsername())
                : gitHubService.featuredRepos(profile.githubRepos());
        return repos.stream()
                .map(GitHubRepoResponse::from)
                .toList();
    }
}
