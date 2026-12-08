package shop.joopyter.blog.profile;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final SiteProfile profile;

    public ProfileController(SiteProfile profile) {
        this.profile = profile;
    }

    @GetMapping
    public ProfileResponse profile() {
        return ProfileResponse.from(profile);
    }
}
