package shop.joopyter.blog.profile;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.emptyString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {"site.github-username=", "site.email="})
class ProfileControllerTest {

    @Autowired
    MockMvc mockMvc;

    @Test
    void profile_yml_내용을_JSON으로_돌려준다() throws Exception {
        mockMvc.perform(get("/api/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.headline").value("백엔드 개발자"))
                .andExpect(jsonPath("$.name", not(emptyString())))
                .andExpect(jsonPath("$.stacks[*].category", hasItem("Backend")))
                .andExpect(jsonPath("$.projects[0].name").value("joopyter.shop"));
    }

    @Test
    void 비어있는_값은_null로_내려준다() throws Exception {
        // @TestPropertySource 로 github-username, email 을 비워 둠
        mockMvc.perform(get("/api/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.githubUrl").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist());
    }
}
