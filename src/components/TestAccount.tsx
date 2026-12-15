import { useState } from 'react'
import type { TestAccount as TestAccountData } from '../types/portfolio'

export default function TestAccount({ account }: { account: TestAccountData }) {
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
      <h3>{account.label}</h3>
      <div><span>ID / Email: {idOrEmail}</span><button type="button" aria-label={`${account.label} ID 또는 Email 복사`} onClick={() => void copy(idOrEmail)}>복사</button></div>
      <div><span>Password: {password}</span><button type="button" aria-label={`${account.label} Password 복사`} onClick={() => void copy(password)}>복사</button></div>
      {account.visitUrl && <a href={account.visitUrl} target="_blank" rel="noreferrer">서비스 방문 ↗</a>}
      <span className="detail__account-status" role="status">{message}</span>
    </div>
  )
}
