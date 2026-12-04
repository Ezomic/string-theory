import { useNavigate } from 'react-router-dom'
import { BigIcon, Button } from './ui'
import styles from './ProblemScreen.module.css'

interface ProblemScreenProps {
  icon: string
  title: string
  body: string
  showReload?: boolean
}

export function ProblemScreen({ icon, title, body, showReload = false }: ProblemScreenProps) {
  const navigate = useNavigate()

  return (
    <div className={styles.screen}>
      <BigIcon tone="bad">{icon}</BigIcon>
      <h2 className={styles.heading}>{title}</h2>
      <p className={styles.body}>{body}</p>
      {showReload ? <Button onClick={() => window.location.reload()}>Reload</Button> : null}
      <Button variant={showReload ? 'ghost' : 'primary'} onClick={() => navigate('/home', { replace: true })}>
        Go home
      </Button>
    </div>
  )
}
