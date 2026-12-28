'use client'

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { useRef, useState, useSyncExternalStore } from 'react'
import { Wechat } from '@/components/social-icons/icons'
import Image from '@/components/Image'

const WECHAT_ACCOUNT = '人工石教育'
const emptySubscribe = () => () => {}

export default function WechatQrcode() {
  const [open, setOpen] = useState(false)
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button
        type="button"
        aria-label="微信公众号二维码"
        onClick={() => setOpen(true)}
        className="cursor-pointer text-sm text-gray-500 transition hover:text-gray-600"
      >
        <Wechat className="hover:text-primary-500 dark:hover:text-primary-400 h-6 w-6 fill-current text-gray-700 dark:text-gray-200" />
      </button>
      {mounted && (
        <Dialog
          open={open}
          onClose={setOpen}
          initialFocus={closeButtonRef}
          className="relative z-50"
        >
          <DialogBackdrop className="fixed inset-0 bg-gray-900/60" />
          <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
            <DialogPanel className="relative w-72 rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800">
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="关闭"
                onClick={() => setOpen(false)}
                className="absolute top-3 right-3 cursor-pointer text-gray-400 transition hover:text-gray-600 dark:hover:text-gray-200"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-5 w-5"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
              <DialogTitle
                as="p"
                className="mb-4 text-center text-lg font-bold text-gray-800 dark:text-gray-100"
              >
                {WECHAT_ACCOUNT} <span className="sr-only">微信公众号二维码</span>
              </DialogTitle>
              <Image
                src="/static/images/wechat-qrcode.jpg"
                alt={`${WECHAT_ACCOUNT} 微信公众号二维码`}
                width={224}
                height={224}
                className="mx-auto h-56 w-56 rounded-lg object-contain"
              />
            </DialogPanel>
          </div>
        </Dialog>
      )}
    </>
  )
}
