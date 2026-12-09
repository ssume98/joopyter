package shop.joopyter.blog.github;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.ExpectedCount.once;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class GitHubServiceTest {

    private static final String URL = "https://api.github.com/users/tester/repos?sort=pushed&per_page=30&type=owner";

    private static final String BODY = """
            [
              {"name": "old-repo",  "html_url": "https://github.com/tester/old-repo",  "stargazers_count": 1,
               "pushed_at": "2026-01-01T00:00:00Z", "fork": false, "language": "Java", "description": "old"},
              {"name": "forked",    "html_url": "https://github.com/tester/forked",    "stargazers_count": 0,
               "pushed_at": "2026-12-01T00:00:00Z", "fork": true,  "language": "Java", "description": null},
              {"name": "new-repo",  "html_url": "https://github.com/tester/new-repo",  "stargazers_count": 3,
               "pushed_at": "2026-11-01T00:00:00Z", "fork": false, "language": "Java", "description": "new"}
            ]
            """;

    private MockRestServiceServer server;
    private MutableClock clock;
    private GitHubService service;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        clock = new MutableClock(Instant.parse("2026-12-08T00:00:00Z"));
        service = new GitHubService(builder, clock);
    }

    @Test
    void 포크를_빼고_최근에_push한_순서로_돌려준다() {
        server.expect(once(), requestTo(URL)).andRespond(withSuccess(BODY, MediaType.APPLICATION_JSON));

        List<GitHubRepo> repos = service.recentRepos("tester");

        assertThat(repos).extracting(GitHubRepo::name).containsExactly("new-repo", "old-repo");
        server.verify();
    }

    @Test
    void 캐시_시간_안에는_GitHub을_다시_부르지_않는다() {
        server.expect(once(), requestTo(URL)).andRespond(withSuccess(BODY, MediaType.APPLICATION_JSON));

        service.recentRepos("tester");
        clock.advance(Duration.ofMinutes(10));
        List<GitHubRepo> second = service.recentRepos("tester");

        assertThat(second).hasSize(2);
        server.verify(); // 요청은 한 번만
    }

    @Test
    void GitHub이_실패하면_마지막_성공_결과를_돌려준다() {
        server.expect(once(), requestTo(URL)).andRespond(withSuccess(BODY, MediaType.APPLICATION_JSON));
        server.expect(once(), requestTo(URL)).andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));

        service.recentRepos("tester");
        clock.advance(Duration.ofHours(1)); // 캐시 만료
        List<GitHubRepo> afterFailure = service.recentRepos("tester");

        assertThat(afterFailure).extracting(GitHubRepo::name).containsExactly("new-repo", "old-repo");
        server.verify();
    }

    @Test
    void 골라_둔_저장소를_적은_순서대로_돌려준다() {
        server.expect(once(), requestTo("https://api.github.com/repos/team/second"))
                .andRespond(withSuccess(repoJson("second", "team/second"), MediaType.APPLICATION_JSON));
        server.expect(once(), requestTo("https://api.github.com/repos/tester/first"))
                .andRespond(withSuccess(repoJson("first", "tester/first"), MediaType.APPLICATION_JSON));

        List<GitHubRepo> repos = service.featuredRepos(List.of("team/second", "tester/first"));

        assertThat(repos).extracting(GitHubRepo::fullName).containsExactly("team/second", "tester/first");
        server.verify();
    }

    @Test
    void 골라_둔_저장소_중_하나라도_실패하면_마지막_성공_결과를_돌려준다() {
        server.expect(once(), requestTo("https://api.github.com/repos/team/a"))
                .andRespond(withSuccess(repoJson("a", "team/a"), MediaType.APPLICATION_JSON));
        server.expect(once(), requestTo("https://api.github.com/repos/team/a"))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));

        service.featuredRepos(List.of("team/a"));
        clock.advance(Duration.ofHours(1));
        List<GitHubRepo> afterFailure = service.featuredRepos(List.of("team/a"));

        assertThat(afterFailure).extracting(GitHubRepo::name).containsExactly("a");
        server.verify();
    }

    @Test
    void owner_repo_형식이_아니면_호출하지_않는다() {
        assertThat(service.featuredRepos(List.of("../users", "no-slash", ""))).isEmpty();
        server.verify();
    }

    private static String repoJson(String name, String fullName) {
        return """
                {"name": "%s", "full_name": "%s", "html_url": "https://github.com/%s",
                 "stargazers_count": 0, "pushed_at": "2026-11-01T00:00:00Z", "fork": false,
                 "language": "Java", "description": null}
                """.formatted(name, fullName, fullName);
    }

    @Test
    void 아이디가_비어있으면_호출하지_않고_빈_목록() {
        assertThat(service.recentRepos("")).isEmpty();
        assertThat(service.recentRepos(null)).isEmpty();
        server.verify(); // 기대한 요청 없음
    }

    /** 테스트에서 시간을 직접 움직이기 위한 Clock */
    private static final class MutableClock extends Clock {
        private Instant now;

        MutableClock(Instant now) {
            this.now = now;
        }

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public ZoneOffset getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }
}
