import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import qrUrl from '../../web-assets/profile/wechat.png'
import './wechat.css'

const wechatId = 'miemiefufu'

export default function WechatContact() {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const timer = useRef<number>()
  const [status, setStatus] = useState('复制')
  const inWechat = /MicroMessenger/i.test(navigator.userAgent)
  const mobile = matchMedia('(pointer: coarse)').matches

  useEffect(() => () => clearTimeout(timer.current), [])

  function toggle(open: boolean) {
    const modal = dialog.current
    const button = trigger.current
    if (!modal || !button || modal.open === open) return
    if (open) {
      setStatus('复制')
      modal.showModal()
    }
    const origin = button.getBoundingClientRect()
    const panel = modal.querySelector('section')!
    const rect = panel.getBoundingClientRect()
    const dx = origin.left + origin.width / 2 - rect.left - rect.width / 2
    const dy = origin.top + origin.height / 2 - rect.top - rect.height / 2
    const timing = {
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : open ? 360 : 240,
      easing: 'cubic-bezier(.22,0,.15,1)',
    }
    const small = { transform: `translate(${dx}px, ${dy}px) scale(${origin.width / rect.width})`, opacity: 0 }
    const full = { transform: 'none', opacity: 1 }
    const animation = panel.animate(open ? [small, full] : [full, small], timing)
    modal.animate({ backgroundColor: open ? ['transparent', '#30282099'] : ['#30282099', 'transparent'] }, timing)
    if (!open) animation.onfinish = () => modal.close()
  }

  async function copy() {
    const field = dialog.current!.querySelector('input')!
    let copied = false
    try {
      await navigator.clipboard.writeText(wechatId)
      copied = true
    } catch {
      // LAN previews over HTTP may not expose the Clipboard API.
      field.focus()
      field.select()
      copied = document.execCommand('copy')
    }
    clearTimeout(timer.current)
    setStatus(copied ? '已复制 ✓' : '请长按复制')
    timer.current = window.setTimeout(() => setStatus('复制'), 2200)
  }

  return (
    <>
      <button type="button" className="wechat-trigger" ref={trigger} onClick={() => toggle(true)}
        aria-label="点击放大微信二维码" aria-haspopup="dialog">
        <span>点击放大 ↗</span>
      </button>
      {createPortal(
        <dialog className="wechat-dialog" ref={dialog} aria-labelledby="wechat-title"
          onCancel={e => { e.preventDefault(); toggle(false) }}
          onClick={e => { if (e.target === e.currentTarget) toggle(false) }}>
          <section>
            <button type="button" className="wechat-close" aria-label="关闭二维码" onClick={() => toggle(false)}>×</button>
            <h2 id="wechat-title">WeChat</h2>
            <div className="wechat-code">
              <img src={qrUrl} alt="王琦的微信好友二维码" />
            </div>
            <p>{inWechat ? '长按二维码，识别并添加好友' : mobile
              ? '保存后，打开微信「扫一扫」从相册选择'
              : '打开微信扫一扫，添加好友'}</p>
            {!inWechat && <a href={qrUrl} download="miemiefufu-wechat.png">保存二维码</a>}
            <div className="wechat-id">
              微信号
              <input aria-label="微信号" readOnly value={wechatId} onClick={e => e.currentTarget.select()} />
              <button type="button" onClick={copy} aria-live="polite">{status}</button>
            </div>
          </section>
        </dialog>, document.body,
      )}
    </>
  )
}
