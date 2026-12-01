import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Projects from './pages/Projects'
import Prototypes from './pages/Prototypes'
import PrototypeView from './pages/PrototypeView'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import About from './pages/About'
import Contact from './pages/Contact'
import CaseStudy from './pages/CaseStudy'
import DesignOpsPOCaseStudy from './pages/DesignOpsPOCaseStudy'
import MobileTaskTrackerPOCaseStudy from './pages/MobileTaskTrackerPOCaseStudy'
import RestaurantPortalPOCaseStudy from './pages/RestaurantPortalPOCaseStudy'
import DocumentReviewCaseStudy from './pages/DocumentReviewCaseStudy'
import POCaseStudy from './pages/POCaseStudy'
import AIIntakeCaseStudy from './pages/AIIntakeCaseStudy'
import IntakeDemo from './pages/IntakeDemo'
import IdeaPipeline from './pages/IdeaPipeline'
import Resume from './pages/Resume'
import Skills from './pages/Skills'
import ChatWidget from './components/ChatWidget'

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

const pageTransition = {
  duration: 0.25,
  ease: 'easeInOut',
}

function PageWrapper({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
    >
      {children}
    </motion.div>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
        <Route path="/projects" element={<PageWrapper><Projects /></PageWrapper>} />
        <Route path="/projects/ai-intake-prioritization" element={<PageWrapper><AIIntakeCaseStudy /></PageWrapper>} />
        <Route path="/projects/enterprise-designops-transformation" element={<PageWrapper><DesignOpsPOCaseStudy /></PageWrapper>} />
        <Route path="/projects/mobile-task-tracker" element={<PageWrapper><MobileTaskTrackerPOCaseStudy /></PageWrapper>} />
        <Route path="/projects/restaurant-portal-redesign" element={<PageWrapper><RestaurantPortalPOCaseStudy /></PageWrapper>} />
        <Route path="/projects/llm-integration-strategy" element={<PageWrapper><DocumentReviewCaseStudy /></PageWrapper>} />
        {import.meta.env.DEV && (
          <Route path="/projects/po-template" element={<PageWrapper><POCaseStudy slug="po-template" showGuidance /></PageWrapper>} />
        )}
        <Route path="/projects/:slug" element={<PageWrapper><CaseStudy /></PageWrapper>} />
        <Route path="/prototypes" element={<PageWrapper><Prototypes /></PageWrapper>} />
        <Route path="/prototypes/idea-lab" element={<IntakeDemo />} />
        <Route path="/prototypes/idea-pipeline" element={<IdeaPipeline />} />
        <Route path="/prototypes/:id" element={<PageWrapper><PrototypeView /></PageWrapper>} />
        <Route path="/skills" element={<PageWrapper><Skills /></PageWrapper>} />
        {import.meta.env.DEV && (
          <>
            <Route path="/blog" element={<PageWrapper><Blog /></PageWrapper>} />
            <Route path="/blog/:slug" element={<PageWrapper><BlogPost /></PageWrapper>} />
            <Route path="/about" element={<PageWrapper><About /></PageWrapper>} />
          </>
        )}
        <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />
        <Route path="/resume" element={<PageWrapper><Resume /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  )
}

function App() {
  const location = useLocation()
  const isStandalone = ['/prototypes/idea-lab', '/prototypes/idea-pipeline', '/prototypes/ediscovery-ai', '/prototypes/restaurant-dashboard', '/prototypes/investigation-platform'].includes(location.pathname)

  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      {!isStandalone && <Navbar />}
      <main className="flex-grow">
        <AnimatedRoutes />
      </main>
      {!isStandalone && <Footer />}
      {!isStandalone && <ChatWidget />}
    </div>
  )
}

export default App
