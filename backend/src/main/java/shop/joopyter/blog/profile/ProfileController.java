package shop.joopyter.blog.profile;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import shop.joopyter.blog.project.ProjectDetailService;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final SiteProfile profile;
    private final ProjectDetailService projectDetailService;

    public ProfileController(SiteProfile profile, ProjectDetailService projectDetailService) {
        this.profile = profile;
        this.projectDetailService = projectDetailService;
    }

    @GetMapping
    public ProfileResponse profile() {
        return ProfileResponse.from(profile, projectDetailService::hasDetail);
    }
}
