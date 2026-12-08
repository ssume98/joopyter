package shop.joopyter.blog.github;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "site.github-username=tester")
class GitHubControllerTest {

    @Autowired
    MockMvc mockMvc;

    @MockitoBean
    GitHubService gitHubService;

    @Test
    void 설정된_아이디의_저장소를_우리_API_형식으로_돌려준다() throws Exception {
        given(gitHubService.recentRepos("tester")).willReturn(List.of(
                new GitHubRepo("joopyter", "personal site", "Java",
                        "https://github.com/tester/joopyter", 3, Instant.parse("2026-12-08T00:00:00Z"), false)
        ));

        mockMvc.perform(get("/api/github/repos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("joopyter"))
                .andExpect(jsonPath("$[0].url").value("https://github.com/tester/joopyter"))
                .andExpect(jsonPath("$[0].stars").value(3))
                // GitHub 원본 필드명은 밖으로 노출하지 않음
                .andExpect(jsonPath("$[0].html_url").doesNotExist());
    }
}
