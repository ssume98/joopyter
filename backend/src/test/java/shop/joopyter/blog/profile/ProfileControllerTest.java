package shop.joopyter.blog.profile;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.emptyString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {"site.github-username=", "site.email=", "site.image="})
class ProfileControllerTest {

    @Autowired
    MockMvc mockMvc;

    @Test
    void profile_yml_내용을_JSON으로_돌려준다() throws Exception {
        mockMvc.perform(get("/api/profile"))
                .andExpect(status().isOk())
                // 문구는 profile.yml 에서 자주 바뀌므로 정확한 값 대신 채워져 있는지만 확인
                .andExpect(jsonPath("$.headline", not(emptyString())))
                .andExpect(jsonPath("$.name", not(emptyString())))
                .andExpect(jsonPath("$.stacks[0].items", not(empty())))
                .andExpect(jsonPath("$.projects[0].name", not(emptyString())))
                .andExpect(jsonPath("$.certifications[0].name", not(emptyString())))
                .andExpect(jsonPath("$.awards[0].issuer", not(emptyString())));
    }

    @Test
    void 비어있는_값은_null로_내려준다() throws Exception {
        // @TestPropertySource 로 github-username, email, image 를 비워 둠
        mockMvc.perform(get("/api/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.githubUrl").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.imageUrl").doesNotExist());
    }
}
