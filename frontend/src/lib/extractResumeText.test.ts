import { describe, expect, it, vi } from 'vitest'

const getDocumentMock = vi.fn()
const extractRawTextMock = vi.fn()

vi.mock('pdfjs-dist/legacy/build/pdf.mjs', () => ({
  GlobalWorkerOptions: {},
  getDocument: getDocumentMock,
}))

vi.mock('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url', () => ({
  default: 'pdf.worker.min.mjs',
}))

vi.mock('mammoth', () => ({
  extractRawText: extractRawTextMock,
}))

const { extractResumeText } = await import('./extractResumeText')

function createFile(name: string, content: string): File {
  return new File([content], name)
}

describe('extractResumeText', () => {
  it('reads .txt files directly', async () => {
    const file = createFile('resume.txt', 'Hello world')
    await expect(extractResumeText(file)).resolves.toBe('Hello world')
  })

  it('reads .md files directly', async () => {
    const file = createFile('resume.md', '# Resume')
    await expect(extractResumeText(file)).resolves.toBe('# Resume')
  })

  it('extracts text from .pdf files page by page', async () => {
    const page = {
      getTextContent: vi.fn().mockResolvedValue({
        items: [{ str: 'Hello' }, { str: 'World' }],
      }),
    }
    getDocumentMock.mockReturnValue({
      promise: Promise.resolve({
        numPages: 1,
        getPage: vi.fn().mockResolvedValue(page),
      }),
    })

    const file = createFile('resume.pdf', 'fake-pdf-bytes')
    await expect(extractResumeText(file)).resolves.toBe('Hello World')
  })

  it('extracts text from .docx files using mammoth', async () => {
    extractRawTextMock.mockResolvedValue({ value: 'Resume text', messages: [] })

    const file = createFile('resume.docx', 'fake-docx-bytes')
    await expect(extractResumeText(file)).resolves.toBe('Resume text')
  })

  it('rejects unsupported file types', async () => {
    const file = createFile('resume.xyz', 'data')
    await expect(extractResumeText(file)).rejects.toThrow(
      'Unsupported file type',
    )
  })
})
