import { Nav } from "@/components/nav"
import { Cursor } from "@/components/cursor"
import { Hero } from "@/components/hero"
import { Now } from "@/components/now"
import { Systems, Earlier } from "@/components/systems"
import { Education } from "@/components/education"
import { About } from "@/components/about"
import { Contact } from "@/components/contact"
import { CloudStage } from "@/components/cloud/cloud-stage"
import { ExplorerBoot } from "@/components/explorer/explorer-boot"
import { ExplorerDialog } from "@/components/explorer/explorer-dialog"
import { allSystems } from "@/content"

export default function HomePage() {
  const withDiagrams = allSystems.filter((s) => s.diagram)
  return (
    <>
      <CloudStage />
      <div id="page-root" className="transition-opacity duration-400 ease-out-expo">
        <Nav />
        <main id="main" className="relative z-10">
          <Hero />
          {/* Scrolling moves the camera through the brain: each section sits beside its region. */}
          <Now />
          <Systems />
          <Earlier />
          <Education />
          <About />
          <Contact />
        </main>
      </div>
      <ExplorerDialog systems={withDiagrams} />
      <Cursor />
      <ExplorerBoot ids={withDiagrams.map((s) => s.id)} />
    </>
  )
}
