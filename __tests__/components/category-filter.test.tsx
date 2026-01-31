import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CategoryFilter } from '@/components/filters/category-filter'

describe('CategoryFilter', () => {
  it('すべてのカテゴリボタンを表示する', () => {
    const mockOnChange = vi.fn()

    render(
      <CategoryFilter
        selectedCategory="all"
        onCategoryChange={mockOnChange}
      />
    )

    expect(screen.getByText('All Tools')).toBeInTheDocument()
    expect(screen.getByText('Editor Integrated')).toBeInTheDocument()
    expect(screen.getByText('CLI')).toBeInTheDocument()
  })

  it('選択中のカテゴリがハイライト表示される', () => {
    const mockOnChange = vi.fn()

    render(
      <CategoryFilter
        selectedCategory="all"
        onCategoryChange={mockOnChange}
      />
    )

    const allButton = screen.getByText('All Tools')
    expect(allButton).toHaveClass('bg-blue-600', 'text-white')

    const cliButton = screen.getByText('CLI')
    expect(cliButton).toHaveClass('bg-gray-100', 'text-gray-700')
  })

  it('ボタンクリックでonCategoryChangeが呼ばれる', () => {
    const mockOnChange = vi.fn()

    render(
      <CategoryFilter
        selectedCategory="all"
        onCategoryChange={mockOnChange}
      />
    )

    const cliButton = screen.getByText('CLI')
    fireEvent.click(cliButton)

    expect(mockOnChange).toHaveBeenCalledWith('cli')
  })

  it('editor-integratedカテゴリを選択できる', () => {
    const mockOnChange = vi.fn()

    render(
      <CategoryFilter
        selectedCategory="all"
        onCategoryChange={mockOnChange}
      />
    )

    const editorButton = screen.getByText('Editor Integrated')
    fireEvent.click(editorButton)

    expect(mockOnChange).toHaveBeenCalledWith('editor-integrated')
  })

  it('All Toolsを選択できる', () => {
    const mockOnChange = vi.fn()

    render(
      <CategoryFilter
        selectedCategory="cli"
        onCategoryChange={mockOnChange}
      />
    )

    const allButton = screen.getByText('All Tools')
    fireEvent.click(allButton)

    expect(mockOnChange).toHaveBeenCalledWith('all')
  })

  it('異なるカテゴリが選択されている状態でレンダリングできる', () => {
    const mockOnChange = vi.fn()

    render(
      <CategoryFilter
        selectedCategory="editor-integrated"
        onCategoryChange={mockOnChange}
      />
    )

    const editorButton = screen.getByText('Editor Integrated')
    expect(editorButton).toHaveClass('bg-blue-600', 'text-white')

    const allButton = screen.getByText('All Tools')
    expect(allButton).toHaveClass('bg-gray-100', 'text-gray-700')
  })
})
