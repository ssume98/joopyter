package shop.joopyter.blog.project;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ProjectControllerTest {

    @Autowired
    MockMvc mockMvc;

    @Test
    void 상세_글이_있는_프로젝트는_본문을_HTML로_돌려준다() throws Exception {
        mockMvc.perform(get("/api/projects/joopyter"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("joopyter"))
                .andExpect(jsonPath("$.contentHtml", containsString("<h2>")))
                // 바깥 링크는 새 탭으로 열림
                .andExpect(jsonPath("$.contentHtml", containsString("target=\"_blank\"")));
    }

    @Test
    void 없는_프로젝트는_404() throws Exception {
        mockMvc.perform(get("/api/projects/no-such-project"))
                .andExpect(status().isNotFound());
    }

    @Test
    void 파일_경로처럼_생긴_주소도_404() throws Exception {
        mockMvc.perform(get("/api/projects/..%2Fprofile"))
                .andExpect(status().isNotFound());
    }

    @Test
    void 소개_API는_상세_페이지가_있는지_알려준다() throws Exception {
        mockMvc.perform(get("/api/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.projects[?(@.hasDetail == true)].slug",
                        containsInAnyOrder("donworry", "cakeshop", "joopyter", "gatchigallae")));
    }

}
