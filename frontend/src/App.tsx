import { Header } from './components/Header'
import { HomePage } from './pages/HomePage'
import { ProjectDetailPage } from './pages/ProjectDetailPage'

const CURRENT_YEAR = new Date().getFullYear()

/** /projects/{slug} 주소에서 slug 를 꺼냅니다. 그 밖의 주소는 메인 화면 */
const PROJECT_PATH = /^\/projects\/([^/]+)\/?$/

/**
 * 화면이 두 가지(메인, 프로젝트 상세)뿐이라 라우터 라이브러리 없이 주소로만 나눕니다.
 * 페이지 이동은 일반 링크(새로 불러오기)로 하고, 서버(Nginx)는 모든 주소에 index.html 을 돌려줍니다.
 */
export default function App() {
  const projectMatch = window.location.pathname.match(PROJECT_PATH)

  return (
    <>
      {projectMatch ? (
        <>
          <Header showExperience showGitHub showContact />
          <main className="container">
            <ProjectDetailPage slug={decodeURIComponent(projectMatch[1])} />
          </main>
        </>
      ) : (
        <HomePage />
      )}

      <footer className="site-footer">
        <div className="container muted">© {CURRENT_YEAR} joopyter.shop</div>
      </footer>
    </>
  )
}
