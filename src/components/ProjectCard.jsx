import { Component } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CirclePlay, FileText, ChevronRight, ExternalLink } from 'lucide-react'
import { IdeaPipelineAnimation, WorkflowPipelineAnimation, DesignOpsTransformAnimation, DocumentReviewAnimation, RestaurantPortalAnimation, TaskTrackerAnimation } from './ProjectCardAnimations'
import { prototypes } from '../data/prototypes'

class AnimationFallbackBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    const { fallback, children } = this.props

    if (this.state.hasError) {
      return fallback
    }

    return children
  }
}

function ProjectCard({ project }) {
  const navigate = useNavigate()
  const prototype = prototypes.find(item => item.caseStudySlug && `/projects/${item.caseStudySlug}` === project.caseStudyUrl)
  const isIdeaPipeline = project.caseStudyUrl === "/projects/ai-intake-prioritization"
  const isAIPowered = project.caseStudyUrl === "/projects/ai-powered-development-workflow"
  const isDesignOps = project.caseStudyUrl === "/projects/enterprise-designops-transformation"
  const isEDiscovery = project.caseStudyUrl === "/projects/llm-integration-strategy"
  const isRestaurant = project.caseStudyUrl === "/projects/restaurant-portal-redesign"
  const isTaskTracker = project.caseStudyUrl === "/projects/mobile-task-tracker"
  const hasCustomScreen = isIdeaPipeline || isAIPowered || isDesignOps || isEDiscovery || isRestaurant || isTaskTracker

  const handleCardClick = () => {
    if (project.caseStudyUrl) {
      navigate(project.caseStudyUrl)
    }
  }

  return (
    <article
      className={`card group flex h-full flex-col ${project.caseStudyUrl ? 'cursor-pointer' : ''}`}
      onClick={handleCardClick}
      data-project-card={project.caseStudyUrl}
    >
      <div className="aspect-video flex items-center justify-center overflow-hidden relative">
        {hasCustomScreen ? (
          <AnimationFallbackBoundary
            fallback={
              project.image ? (
                <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                  <span className="text-white text-4xl font-bold">{project.title.charAt(0)}</span>
                </div>
              )
            }
          >
            <div className="absolute inset-0">
              {isIdeaPipeline ? (
                <IdeaPipelineAnimation />
              ) : isAIPowered ? (
                <WorkflowPipelineAnimation />
              ) : isDesignOps ? (
                <DesignOpsTransformAnimation />
              ) : isTaskTracker ? (
                <TaskTrackerAnimation />
              ) : isRestaurant ? (
                <RestaurantPortalAnimation />
              ) : (
                <DocumentReviewAnimation />
              )}
            </div>
          </AnimationFallbackBoundary>
        ) : project.image ? (
          <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
            <span className="text-white text-4xl font-bold">{project.title.charAt(0)}</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex min-h-14 flex-wrap content-start gap-2">
          {project.tags.map(tag => (
            <span key={tag} className="whitespace-nowrap px-2 py-1 text-xs font-medium bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full">
              {tag}
            </span>
          ))}
        </div>
        <h3 className="mb-2 whitespace-nowrap text-sm leading-6 font-semibold text-gray-900 dark:text-white md:text-base xl:text-sm">
          {project.caseStudyUrl ? <Link to={project.caseStudyUrl} aria-label={`${project.title} case study`} className="hover:underline" onClick={event => event.stopPropagation()}>{project.title}</Link> : project.title}
        </h3>
        <p className="mb-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">{project.description}</p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-100 pt-4 dark:border-gray-700/50">
          {prototype && (
            <Link
              to={`/prototypes/${prototype.id}`}
              aria-label={`Explore Prototype: ${project.title}`}
              className="group/link inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
              onClick={(event) => event.stopPropagation()}
            >
              <CirclePlay size={14} aria-hidden="true" />
              Explore Prototype
              <ChevronRight size={12} aria-hidden="true" className="transition-transform group-hover/link:translate-x-1" />
            </Link>
          )}
          {project.caseStudyUrl && (
            <Link
              to={project.caseStudyUrl}
              className="group/case inline-flex items-center gap-1 whitespace-nowrap text-xs text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              onClick={(event) => event.stopPropagation()}
            >
              <FileText size={14} aria-hidden="true" />
              Case Study
              <ChevronRight size={12} aria-hidden="true" className="transition-transform group-hover/case:translate-x-0.5" />
            </Link>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              onClick={(event) => event.stopPropagation()}
            >
              <ExternalLink size={14} aria-hidden="true" />
              View Live
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProjectCard
