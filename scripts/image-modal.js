const expandableImages = document.querySelectorAll('.project-image .lazy')
const modal = document.getElementById('image-expand-modal')
const modalImage = modal?.querySelector('.modal-image')
const modalClose = modal?.querySelector('.modal-close')

if (modal && modalImage && modalClose) {
  const imageContainer = document.createElement('div')
  imageContainer.className = 'modal-image-container'
  modal.insertBefore(imageContainer, modalImage)
  imageContainer.appendChild(modalImage)

  let activeImage
  let fitScale = 1
  let imageScale = 1

  modal.setAttribute('role', 'dialog')
  modal.setAttribute('aria-modal', 'true')
  modal.setAttribute('aria-label', 'Expanded image')

  const zoomControls = document.createElement('div')
  zoomControls.className = 'modal-zoom-controls'

  const createZoomButton = (label, text) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = text
    button.setAttribute('aria-label', label)
    zoomControls.appendChild(button)
    return button
  }

  const zoomOutButton = createZoomButton('Zoom out', '-')
  const fitButton = createZoomButton('Fit image to screen', 'Fit')
  const zoomInButton = createZoomButton('Zoom in', '+')
  const zoomPercentage = document.createElement('output')
  zoomPercentage.className = 'modal-zoom-percentage'
  zoomPercentage.setAttribute('aria-live', 'polite')
  zoomControls.appendChild(zoomPercentage)
  modal.insertBefore(zoomControls, modalClose)

  const applyScale = (scale) => {
    imageScale = Math.max(fitScale, Math.min(scale, 5))
    modalImage.style.width = `${Math.round(modalImage.naturalWidth * imageScale)}px`
    modalImage.style.height = `${Math.round(modalImage.naturalHeight * imageScale)}px`
    modal.classList.toggle('zoomed', imageScale > fitScale * 1.01)
    zoomPercentage.value = `${Math.round(imageScale * 100)}%`
    zoomPercentage.textContent = zoomPercentage.value
  }

  const zoomAt = (scale, clientX, clientY) => {
    const previousRect = modalImage.getBoundingClientRect()
    if (!previousRect.width || !previousRect.height) return

    const imageX = (clientX - previousRect.left) / previousRect.width
    const imageY = (clientY - previousRect.top) / previousRect.height

    applyScale(scale)
    requestAnimationFrame(() => {
      const nextRect = modalImage.getBoundingClientRect()
      modal.scrollLeft += nextRect.left + imageX * nextRect.width - clientX
      modal.scrollTop += nextRect.top + imageY * nextRect.height - clientY
    })
  }

  const fitImage = () => {
    if (!modalImage.naturalWidth || !modalImage.naturalHeight) return

    const availableWidth = Math.max(window.innerWidth - 48, 1)
    const availableHeight = Math.max(window.innerHeight - 48, 1)
    fitScale = Math.min(
      1.5,
      availableWidth / modalImage.naturalWidth,
      availableHeight / modalImage.naturalHeight
    )
    applyScale(fitScale)
    modal.scrollTo(0, 0)
  }

  const closeModal = () => {
    modal.classList.remove('open', 'zoomed')
    document.body.classList.remove('image-modal-open')
    modal.scrollTo(0, 0)
    modalImage.removeAttribute('src')
    modalImage.removeAttribute('alt')
    modalImage.style.removeProperty('width')
    modalImage.style.removeProperty('height')
    zoomPercentage.value = ''
    zoomPercentage.textContent = ''
    activeImage?.focus()
  }

  const openModal = (image) => {
    activeImage = image
    modalImage.src = image.currentSrc || image.getAttribute('src') || image.dataset.src
    modalImage.alt = image.alt
    modal.scrollTo(0, 0)
    modal.classList.add('open')
    document.body.classList.add('image-modal-open')

    if (modalImage.complete && modalImage.naturalWidth) fitImage()
    modalClose.focus()
  }

  expandableImages.forEach((image) => {
    image.tabIndex = 0
    image.addEventListener('click', () => openModal(image))
    image.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        openModal(image)
      }
    })
  })

  modalImage.addEventListener('load', fitImage)
  modalImage.addEventListener('click', (event) => {
    zoomAt(imageScale + 0.1, event.clientX, event.clientY)
  })

  modalImage.addEventListener('wheel', (event) => {
    event.preventDefault()
    zoomAt(imageScale + (event.deltaY < 0 ? 0.1 : -0.1), event.clientX, event.clientY)
  }, { passive: false })

  zoomOutButton.addEventListener('click', () => applyScale(imageScale - 0.1))
  fitButton.addEventListener('click', fitImage)
  zoomInButton.addEventListener('click', () => applyScale(imageScale + 0.1))

  modalClose.addEventListener('click', (event) => {
    event.preventDefault()
    closeModal()
  })

  modal.addEventListener('click', (event) => {
    if (event.target === modal || event.target === imageContainer) closeModal()
  })

  document.addEventListener('keydown', (event) => {
    if (!modal.classList.contains('open')) return

    if (event.key === 'Escape') closeModal()
    if (event.key === '+' || event.key === '=') applyScale(imageScale + 0.1)
    if (event.key === '-') applyScale(imageScale - 0.1)
    if (event.key === '0') fitImage()
  })

  window.addEventListener('resize', () => {
    if (modal.classList.contains('open') && !modal.classList.contains('zoomed')) fitImage()
  })
}
