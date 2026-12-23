import { useState } from 'react'
import type { TestAccount as TestAccountData } from '../types/portfolio'
import { MagneticAnchor, MagneticButton } from './MagneticLink'

export default function TestAccount({ account, showLabel = true }: { account: TestAccountData; showLabel?: boolean }) {
  const [message, setMessage] = useState('')
  const idOrEmail = account.idOrEmail
  const password = account.password
  if (!idOrEmail || !password) return null

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setMessage('복사했습니다.')
    } catch {
      setMessage('복사하지 못했습니다.')
    }
  }

  return (
    <div className="detail__account">
      {showLabel && <h3>{account.label}</h3>}
      <div><span>ID: {idOrEmail}</span><MagneticButton className="detail__copy" type="button" aria-label={`${account.label} ID 복사`} onClick={() => void copy(idOrEmail)}>Copy</MagneticButton></div>
      <div><span>Password: {password}</span><MagneticButton className="detail__copy" type="button" aria-label={`${account.label} Password 복사`} onClick={() => void copy(password)}>Copy</MagneticButton></div>
      {account.visitUrl && <MagneticAnchor href={account.visitUrl} target="_blank" rel="noreferrer">Site ↗</MagneticAnchor>}
      <span className="detail__account-status" role="status">{message}</span>
    </div>
  )
}
