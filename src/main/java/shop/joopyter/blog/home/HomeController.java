package shop.joopyter.blog.home;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import shop.joopyter.blog.github.GitHubService;
import shop.joopyter.blog.profile.SiteProfile;

@Controller
public class HomeController {

    private final SiteProfile profile;
    private final GitHubService gitHubService;

    public HomeController(SiteProfile profile, GitHubService gitHubService) {
        this.profile = profile;
        this.gitHubService = gitHubService;
    }

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("profile", profile);
        model.addAttribute("repos", gitHubService.recentRepos(profile.githubUsername()));
        return "index";
    }
}
