package shop.joopyter.blog.project;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectDetailService projectDetailService;

    public ProjectController(ProjectDetailService projectDetailService) {
        this.projectDetailService = projectDetailService;
    }

    /** 프로젝트 상세 (카드 정보 + 본문 HTML). 없는 프로젝트면 404 */
    @GetMapping("/{slug}")
    public ProjectDetailResponse detail(@PathVariable String slug) {
        return projectDetailService.find(slug)
                .map(ProjectDetailResponse::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "프로젝트를 찾을 수 없습니다."));
    }
}
