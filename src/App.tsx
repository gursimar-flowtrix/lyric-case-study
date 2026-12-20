import { useEffect } from 'react'
import { applyThemeVars } from './tpl/theme'
import { PageShader, useGlassPointer } from './tpl/PageShader'
import { FoldBlur, Footer, More, Nav, Toc } from './tpl/Chrome'
import { Hero, Sidebar } from './tpl/Hero'
import { Challenges, DesignSystem, Outcome, Overview, Story, Strategy } from './tpl/Story'
import { FlipperXTile } from './tpl/FlipperX'
import { HandsTile, ZoomGridTile, SalesTile, TestimonialRow } from './tpl/Late'
import { BillboardTile, MissionSlideTile } from './tpl/Billboard'
import { MonthlyBonusTile, NotifyTile, PlanListTile, VisibilityTile } from './tpl/Comp'
import { BonusTile, ComplexityTile, FlipperAnswerTile, WorkflowTile, FlipperChatTile, MissionPhoneTile, ImageTile, LiveTile, QuoteColumnTile } from './tpl/Tiles'

/**
 * Same section and tile order as the Flowtrix template (Salesken, story b).
 * Each tile is its own slot so it can get a bespoke animation later.
 */
export function App() {
  useEffect(() => {
    document.documentElement.classList.add('v3')
    applyThemeVars()
  }, [])
  useGlassPointer()
  return (
    <>
      <Nav />
      <PageShader />
      <Toc />
      <main id="top">
        <Hero />
        <div className="container body">
          <Sidebar />
          <div className="gallery">
            {/* Mockup order follows the Dolfin Figma frame. */}
            <LiveTile />
            <Overview />
            <BonusTile />
            <div className="row2">
              <ImageTile shape="tall" src="./img/phone-hand.webp" label="Dolfin on a phone" />
              <QuoteColumnTile />
            </div>
            <ComplexityTile />
            <Challenges />
            <FlipperXTile />
            <div className="row2">
              <FlipperChatTile />
              <MissionPhoneTile />
            </div>
            <BillboardTile />
            <Strategy />
            <div className="row2">
              <PlanListTile />
              <MonthlyBonusTile />
            </div>
            <div className="row2">
              <VisibilityTile />
              <NotifyTile />
            </div>
            <MissionSlideTile />
            <Story id="product-ui" />
            <div className="row2">
              <WorkflowTile />
              <FlipperAnswerTile />
            </div>
            <Story id="approach" />
            <div className="row2">
              <ZoomGridTile />
              <SalesTile />
            </div>
            <DesignSystem />
            <TestimonialRow />
            <Outcome />
            <HandsTile />
          </div>
        </div>
        <More />
      </main>
      <Footer />
      <FoldBlur />
    </>
  )
}

