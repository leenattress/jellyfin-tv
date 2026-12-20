export default function LoginForm({
  serverUrl, onServerUrlChange,
  username, onUsernameChange,
  password, onPasswordChange,
  onSubmit,
}) {
  return (
    <form onSubmit={onSubmit}>
      <label>Server URL
        <input value={serverUrl} onChange={e => onServerUrlChange(e.target.value)} size="32" />
      </label>
      <label>Username
        <input value={username} onChange={e => onUsernameChange(e.target.value)} autoComplete="username" autoFocus />
      </label>
      <label>Password
        <input type="password" value={password} onChange={e => onPasswordChange(e.target.value)} autoComplete="current-password" />
      </label>
      <button type="submit" className="login-submit">Login</button>
    </form>
  )
}
