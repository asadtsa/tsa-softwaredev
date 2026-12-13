import { Link, useParams } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'
import { scenariosIn } from '../data/scenarios'
import { SignPlate } from '../components/SignPlate'
import { useAttempts } from '../state/progress'
import { scenarioHref } from '../state/session'
import type { CategoryId } from '../types'
import './CategoryDetail.css'

const LEVEL = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' } as const

export default function CategoryDetail() {
  const { categoryId } = useParams()
  const attempts = useAttempts()
  const category = CATEGORIES.find((c) => c.id === categoryId)
  if (!category) {
    return (
      <div className="wrap page">
        <h1>Category not found</h1>
        <Link to="/categories">See all categories</Link>
      </div>
    )
  }
  const list = scenariosIn(category.id as CategoryId)
  const statusOf = (id: string) => {
    const mine = attempts.filter((a) => a.scenarioId === id)
    if (!mine.length) return 'new'
    return mine[mine.length - 1].correct ? 'passed' : 'missed'
  }

  return (
    <div className="wrap page">
      <Link to="/categories" className="back">
        All categories
      </Link>
      <header className="cat-head">
        <SignPlate sign={category.sign} size={88} />
        <div>
          <h1 className="page-title">{category.name}</h1>
          <p className="muted page-sub">{category.summary}</p>
        </div>
      </header>

      {list.length === 0 ? (
        <p className="empty">Scenarios for this category are being written. Try Intersections and right-of-way for now.</p>
      ) : (
        <>
          <Link className="btn btn-primary" to={scenarioHref(list[0].id, 'practice')}>
            Practice this category
          </Link>
          <ol className="scenario-list">
            {list.map((s) => {
              const st = statusOf(s.id)
              return (
                <li key={s.id}>
                  <Link to={scenarioHref(s.id, 'practice')}>
                    <span className="s-title">{s.title}</span>
                    <span className="s-level muted">{LEVEL[s.difficulty]}</span>
                    <span className={`s-status s-${st}`}>{st === 'new' ? 'Not tried' : st === 'passed' ? 'Passed' : 'Missed'}</span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </div>
  )
}
