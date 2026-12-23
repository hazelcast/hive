import React from 'react'
import startCase from 'lodash/startCase'
import { fireEvent, screen, within, act, render, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { axeDefaultOptions, renderAndCheckA11Y } from '../../../src/test-helpers'

import { getColumns } from './utils'
import { Table } from '../../../src/components/Table/Table'
import { bigDataSet, smallDataSet } from './consts'

import cellStyles from '../../../src/components/Table/Cell.module.css'
import typographyStyles from '../../../src/components/Table/numericTypography.module.css'
import headerStyles from '../../../src/components/Table/Header.module.css'
import tableContentStyles from '../../../src/components/Table/TableContent.module.css'
import paginationStyles from '../../src/Pagination.module.css'

const rules = axeDefaultOptions?.rules ?? {}
const axeOptions = {
  ...axeDefaultOptions,
  rules: {
    ...rules,
    'autocomplete-valid': { enabled: false },
  },
}

jest.mock('../../../src/components/Table/utils', () => ({
  ...jest.requireActual('../../../src/components/Table/utils'),
  getCellStyle: () => {
    const width = '100px'
    const minWidth = '100px'
    const maxWidth = '100px'
    return {
      width,
      minWidth: minWidth || width,
      flex: `${width} 0 auto`,
      boxSizing: 'border-box',
      maxWidth,
    }
  },
}))

describe('Table', () => {
  it('uses numeric typography for table values by default and respects explicit overrides', () => {
    render(
      <Table
        columns={[
          { Header: 'Count', accessor: 'count' },
          { Header: 'Formatted', accessor: 'formatted' },
          { Header: 'Latency', accessor: 'latency' },
          { Header: 'Address', accessor: 'address', Footer: 'Footer 0' },
          { Header: 'Explicit', accessor: 'explicit', numeric: true },
          {
            Header: 'Wrapped',
            accessor: ({ wrapped }) => (
              <span>
                <span>{wrapped}</span>
              </span>
            ),
          },
          { Header: 'Code', accessor: ({ code }) => <span>{code}</span>, numeric: false, Footer: 'Plain 0' },
          { Header: 'Name', accessor: 'name' },
        ]}
        data={[{ count: 0, formatted: '0 B', latency: '0ms', address: '10.0.0.1', explicit: '001', wrapped: 10, code: 123, name: 'Group' }]}
        hidePagination
      />,
    )
    for (const value of ['0', '0 B', '0ms', '10.0.0.1', '001', '10', 'Group', 'Footer 0']) {
      expect(screen.getByText(value).closest('[role="cell"]')).toHaveClass(typographyStyles.numeric)
    }
    expect(screen.getByText('123').closest('[role="cell"]')).not.toHaveClass(typographyStyles.numeric)
    expect(screen.getByText('Plain 0').closest('[role="cell"]')).not.toHaveClass(typographyStyles.numeric)
  })

  it('renders a reusable heading, search and actions in the table surface', async () => {
    const onAction = jest.fn()
    const columns = [{ Header: 'Name', accessor: 'name' as const }]
    const data = [{ name: 'Alpha' }, { name: 'Beta' }]

    const Example = () => {
      const [query, setQuery] = React.useState('')

      return (
        <Table
          variant="surface"
          title="Members"
          titleTagName="h3"
          description="Member details"
          actions={<button onClick={onAction}>Export</button>}
          search={{ value: query, onChange: setQuery, ariaLabel: 'Search members', placeholder: 'Search members...' }}
          searchValue={query}
          columns={columns}
          data={data}
          hidePagination
        />
      )
    }

    await renderAndCheckA11Y(<Example />)
    expect(screen.getByRole('heading', { name: 'Members', level: 3 })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Members' })).toBeInTheDocument()
    expect(screen.getByText('Member details')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Export' }))
    expect(onAction).toHaveBeenCalledTimes(1)

    const search = screen.getByRole('searchbox', { name: 'Search members' })
    await userEvent.type(search, 'Alpha')
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.queryByText('Beta')).not.toBeInTheDocument()
    await userEvent.clear(search)
    await userEvent.type(search, 'unknown')
    expect(screen.getByText('No results found')).toBeInTheDocument()
    expect(screen.queryByRole('columnheader')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument()
    expect(search).toBeInTheDocument()
    await userEvent.clear(search)
    expect(screen.getByText('Beta')).toBeInTheDocument()
  })

  it('allows the search control to be used without local filtering', async () => {
    const onChange = jest.fn()
    render(
      <Table
        columns={[{ Header: 'Name', accessor: 'name' }]}
        data={[{ name: 'Alpha' }]}
        search={{ value: '', onChange, ariaLabel: 'Search remotely' }}
        hidePagination
      />,
    )
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search remotely' }), 'b')
    expect(onChange).toHaveBeenCalledWith('b')
    expect(screen.getByText('Alpha')).toBeInTheDocument()
  })

  it('renders table and pagination with correct props', async () => {
    const columns = getColumns({})

    await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={smallDataSet} disableSortBy />, {
      axeOptions,
    })

    const tableWrapper = screen.queryByTestId('table-test')

    const table = within(tableWrapper!).queryByTestId('table')

    expect(table!.getAttribute('role')).toBe('table')
    expect(table!.getAttribute('aria-rowcount')).toBe(String(smallDataSet.length + 1))

    const headerRowGroup = within(tableWrapper!).queryByTestId('table-header-row-group')

    expect(headerRowGroup).toBeInTheDocument()
    expect(headerRowGroup!.getAttribute('role')).toBe('rowgroup')

    const headerRow = within(headerRowGroup!).queryByTestId('table-header-row')

    expect(headerRow).toBeInTheDocument()
    expect(headerRow!.getAttribute('role')).toBe('row')
    expect(headerRow!.getAttribute('aria-rowindex')).toBe('1')

    within(headerRowGroup!)
      .getAllByTestId('table-header-container')
      .forEach((header, i: number) => {
        const column = columns[i]
        expect(header.getAttribute('role')).toBe('columnheader')
        expect(header.getAttribute('aria-colspan')).toBe('1')

        const content = within(header).queryByTestId('table-header-content')

        expect(content).toBeInTheDocument()
        expect(content!.getAttribute('class')?.includes(cellStyles[`align${startCase(column.align)}`])).toBeTruthy()
      })

    const tableContent = within(tableWrapper!).queryByTestId('table-content')

    expect(tableContent).toBeInTheDocument()
    expect(tableContent?.getAttribute('class')).toBe('content')

    const cellRows = within(tableContent!).queryAllByTestId('table-cell-row')
    cellRows.forEach((cellRow, i: number) => {
      expect(cellRow.getAttribute('role')).toBe('row')
      expect(cellRow.getAttribute('aria-rowindex')).toBe(String(i + 2))

      const cells = within(cellRow).queryAllByTestId('table-cell')

      cells.forEach((cell, j) => {
        const column = columns[j]
        expect(cell.getAttribute('role')).toBe('cell')
        if (column) {
          expect(cell.getAttribute('class')?.includes(cellStyles[`align${startCase(column.align)}`])).toBeTruthy()
        }
      })
    })

    const pagination = within(tableWrapper!).queryByTestId('pagination')

    expect(pagination).toBeInTheDocument()
    expect(within(pagination!).queryByTestId('pagination-buttons')).not.toBeInTheDocument()
    expect(within(pagination!).queryByTestId('pagination-rows-per-page-select')).not.toBeInTheDocument()

    expect(screen.queryByTestId('table-no-data')).not.toBeInTheDocument()
    expect(screen.queryByTestId('table-loader-cell')).not.toBeInTheDocument()
  })

  it('renders header and cells for a column with an explicit minWidth of 0', async () => {
    const columns = getColumns({ withZeroMinWidth: true })

    await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={smallDataSet} disableSortBy />, {
      axeOptions,
    })

    const tableWrapper = screen.queryByTestId('table-test')

    expect(within(tableWrapper!).queryAllByTestId('table-header-container')).toHaveLength(columns.length)
    expect(within(tableWrapper!).queryAllByTestId('table-cell')).toHaveLength(columns.length * smallDataSet.length)
  })

  it('renders table footer with correct props', async () => {
    const columns = getColumns({ withFooter: true })

    await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={smallDataSet} disableSortBy />, {
      axeOptions,
    })

    const footerRowGroup = screen.queryByTestId('table-footer-row-group')

    expect(footerRowGroup).toBeInTheDocument()
    expect(footerRowGroup!.getAttribute('role')).toBe('rowgroup')

    const footerRow = within(footerRowGroup!).queryByTestId('table-cell-row')

    expect(footerRow).toBeInTheDocument()
    expect(footerRow!.getAttribute('role')).toBe('row')
    expect(footerRow!.getAttribute('aria-rowindex')).toBe('12')

    const cells = within(footerRow!).queryAllByTestId('table-cell')
    cells.forEach((footer, i) => {
      expect(footer.getAttribute('role')).toBe('cell')
      expect(footer.getAttribute('aria-colspan')).toBe('1')
      expect(footer.getAttribute('class')?.includes(cellStyles[`align${startCase(columns[i].align)}`])).toBeTruthy()
    })
  })

  it('renders table without pagination', async () => {
    const columns = getColumns({})

    await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={smallDataSet} hidePagination />)

    expect(screen.queryByTestId('table')).toBeInTheDocument()
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument()
  })

  it('renders table with sorting capabilities', async () => {
    const columns = getColumns({})

    await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={smallDataSet} />, { axeOptions })

    const headers = screen.queryAllByTestId('table-header-container')

    for (const header of headers) {
      const content = within(header).getByTestId('table-header-content')
      // Sorting enabled but not used
      expect(header.getAttribute('aria-sort')).toBe(null)
      expect(content.getAttribute('class')?.includes(headerStyles.sortable)).toBeTruthy()

      // Let's sort!
      await act(async () => {
        await userEvent.click(content)
      })

      expect(header.getAttribute('aria-sort')).toBe('ascending')
      expect(content.getAttribute('class')?.includes(headerStyles.sortable)).toBeTruthy()

      // Let's sort in descending order
      await act(async () => {
        await userEvent.click(content)
      })

      expect(header.getAttribute('aria-sort')).toBe('descending')
      expect(content.getAttribute('class')?.includes(headerStyles.sortable)).toBeTruthy()

      // Back to default state
      await act(async () => {
        await userEvent.click(content)
      })

      expect(header.getAttribute('aria-sort')).toBe(null)
      expect(content.getAttribute('class')?.includes(headerStyles.sortable)).toBeTruthy()
    }
  })

  it('renders table without data', async () => {
    const columns = getColumns({ withFooter: true })

    await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={[]} hidePagination />)

    expect(screen.queryByTestId('table')).toBeInTheDocument()
    expect(screen.queryByTestId('table-footer-row-group')).not.toBeInTheDocument()
    expect(screen.queryByTestId('table-no-data')).toBeInTheDocument()
    expect(screen.getByText('No data yet')).toBeInTheDocument()
    expect(screen.queryByRole('columnheader')).not.toBeInTheDocument()
    expect(screen.queryByTestId('empty-state-icon')).not.toBeInTheDocument()
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument()
  })

  it('displays custom empty content and keeps the table controls', async () => {
    await renderAndCheckA11Y(
      <Table
        columns={[{ Header: 'Name', accessor: 'name' }]}
        data={[]}
        title="Members"
        search={{ value: '', onChange: jest.fn(), ariaLabel: 'Search members' }}
        actions={<button>Export</button>}
        noDataTitle="No members yet"
        noDataDescription="Members will appear here."
      />,
    )
    expect(screen.getByRole('heading', { name: 'Members' })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Search members' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('No members yetMembers will appear here.')
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '1')
    expect(screen.queryByRole('columnheader')).not.toBeInTheDocument()
  })

  it('renders table with loader when data exists', async () => {
    const columns = getColumns({ withFooter: true })

    await renderAndCheckA11Y(<Table loading data-test="table-test" columns={columns} data={smallDataSet} hidePagination />)

    expect(screen.queryByTestId('table')).toBeInTheDocument()
    expect(screen.queryByTestId('table-footer-row-group')).not.toBeInTheDocument()
    expect(screen.queryByTestId('table-no-data')).not.toBeInTheDocument()
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument()
  })

  it('renders table with loader when data not exists', async () => {
    const columns = getColumns({ withFooter: true })

    await renderAndCheckA11Y(<Table loading data-test="table-test" columns={columns} data={[]} hidePagination />)

    expect(screen.queryByTestId('table')).toBeInTheDocument()
    expect(screen.queryByTestId('table-footer-row-group')).not.toBeInTheDocument()
    expect(screen.queryByTestId('table-no-data')).not.toBeInTheDocument()
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument()
  })

  it('shows loading rather than an empty state when overlay loading has no data', async () => {
    await renderAndCheckA11Y(<Table loading overlayLoading columns={getColumns({})} data={[]} hidePagination />)
    expect(screen.queryByTestId('table-no-data')).not.toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').length).toBeGreaterThan(0)
    expect(screen.getByRole('img', { name: 'Loader icon' })).toBeInTheDocument()
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '2')
  })

  it('renders table without header', async () => {
    const columns = getColumns({ withFooter: true })

    await renderAndCheckA11Y(<Table hideHeader data-test="table-test" columns={columns} data={[]} hidePagination />)

    expect(screen.queryByTestId('table')).toBeInTheDocument()
    expect(screen.queryByTestId('table-header-row-group')).not.toBeInTheDocument()
  })

  it('Reset out of range pageIndex to last available page', async () => {
    const columns = getColumns({ withFooter: true })

    const { rerender } = await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={bigDataSet} />)

    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[0].name)).toBeInTheDocument()
    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[10].name)).not.toBeInTheDocument()

    await userEvent.click(screen.getByTestId('pagination-buttons-next-page'))

    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[10].name)).toBeInTheDocument()
    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[0].name)).not.toBeInTheDocument()

    rerender(<Table data-test="table-test" columns={columns} data={smallDataSet} />)
    await act(async () => {})

    expect(within(screen.getByTestId('table-content')).queryByText(smallDataSet[0].name)).toBeInTheDocument()
    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[10].name)).not.toBeInTheDocument()
  })

  it('Controlled pagination', async () => {
    const columns = getColumns({ withFooter: true })

    const { rerender } = await renderAndCheckA11Y(<Table data-test="table-test" pageIndex={1} columns={columns} data={bigDataSet} />)

    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[0].name)).not.toBeInTheDocument()
    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[20].name)).not.toBeInTheDocument()
    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[10].name)).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('pagination-buttons-next-page'))

    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[0].name)).not.toBeInTheDocument()
    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[20].name)).toBeInTheDocument()
    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[10].name)).not.toBeInTheDocument()

    rerender(<Table data-test="table-test" pageIndex={2} columns={columns} data={bigDataSet} />)

    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[10].name)).not.toBeInTheDocument()
    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[20].name)).toBeInTheDocument()
    expect(within(screen.getByTestId('table-content')).queryByText(bigDataSet[30].name)).not.toBeInTheDocument()
  })

  describe('pagination footer total', () => {
    // Pagination collapses to a small view (hiding the "X - Y of Z" text) below a width
    // breakpoint measured via offsetWidth, which jsdom always reports as 0 - force a "wide"
    // layout so these two tests can assert on that text, restoring it after each so later
    // tests keep seeing jsdom's real (0) offsetWidth.
    const originalOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')

    beforeEach(() => {
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        value: 1024,
      })
    })

    afterEach(() => {
      if (originalOffsetWidth) {
        Object.defineProperty(HTMLElement.prototype, 'offsetWidth', originalOffsetWidth)
      }
    })

    it('shows totalCount (not data.length) under manual pagination', async () => {
      const columns = getColumns({})

      await renderAndCheckA11Y(
        <Table data-test="table-test" columns={columns} data={smallDataSet.slice(0, 3)} manualPagination pageCount={1} totalCount={7} />,
        { axeOptions },
      )

      expect(screen.getByTestId('pagination-range-of-shown-items')).toHaveTextContent('1 – 7 of 7')
    })

    it('falls back to data.length when totalCount is not provided', async () => {
      const columns = getColumns({})

      await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={smallDataSet} />, { axeOptions })

      expect(screen.getByTestId('pagination-range-of-shown-items')).toHaveTextContent(
        `1 – ${smallDataSet.length} of ${smallDataSet.length}`,
      )
    })

    it('shows filtered totals and hides pagination and footer when there are no matches', async () => {
      const columns = [{ Header: 'Name', accessor: 'name' as const, Footer: 'Names' }]
      const data = [{ name: 'Alpha' }, { name: 'Beta' }]
      const { rerender } = render(<Table columns={columns} data={data} searchValue="Alpha" />)

      await waitFor(() => expect(screen.getByTestId('pagination-range-of-shown-items')).toHaveTextContent('1 – 1 of 1'))
      rerender(<Table columns={columns} data={data} searchValue="missing" />)
      await waitFor(() => expect(screen.getByText('No results found')).toBeInTheDocument())
      expect(screen.queryByTestId('pagination')).not.toBeInTheDocument()
      expect(screen.queryByTestId('table-footer-row-group')).not.toBeInTheDocument()
      rerender(<Table columns={columns} data={data} searchValue="" />)
      await waitFor(() => expect(screen.getByTestId('pagination-range-of-shown-items')).toHaveTextContent('1 – 2 of 2'))
    })
  })

  it('SubRows', async () => {
    const columns = getColumns({ withFooter: true })

    await renderAndCheckA11Y(
      <Table
        data-test="table-test"
        columns={columns}
        data={[{ ...smallDataSet[0], subRows: [smallDataSet[4], smallDataSet[5]] }, ...smallDataSet.slice(1)]}
      />,
    )

    expect(screen.getAllByTestId('row-expander').length).toBe(1)
    expect(within(screen.getByTestId('table-cell-row-group')).getAllByTestId('table-cell-row').length).toBe(10)
    expect(screen.getByTestId('row-expander').getAttribute('aria-expanded')).toBe('false')

    await userEvent.click(screen.getByTestId('row-expander'))

    expect(within(screen.getByTestId('table-cell-row-group')).getAllByTestId('table-cell-row').length).toBe(12)
    expect(screen.getByTestId('row-expander').getAttribute('aria-expanded')).toBe('true')
  })

  it('Custom expandable content', async () => {
    const columns = getColumns({ withFooter: true })
    const onRowClick = jest.fn()

    await renderAndCheckA11Y(
      <Table
        data-test="table-test"
        columns={columns}
        data={smallDataSet}
        onRowClick={onRowClick}
        getCustomRowProps={() => ({ className: 'custom-row' })}
        renderRowSubComponent={() => <div data-test="custom-expandable-content" />}
      />,
    )

    expect(screen.getAllByTestId('row-expander').length).toBe(10)
    expect(screen.queryByTestId('custom-expandable-content')).not.toBeInTheDocument()

    const expander = screen.getAllByTestId('row-expander')[0]
    await userEvent.click(expander)

    expect(screen.getAllByTestId('custom-expandable-content').length).toBe(1)
    expect(expander.closest('[data-test="table-cell-row"]')).toHaveClass('custom-row', tableContentStyles.expanded)
    expect(onRowClick).not.toHaveBeenCalled()
    expect(expander).toHaveAttribute('aria-label', 'Collapse row')

    expander.focus()
    await userEvent.keyboard('{Enter}')
    expect(screen.queryByTestId('custom-expandable-content')).not.toBeInTheDocument()
    expect(expander.closest('[data-test="table-cell-row"]')).not.toHaveClass(tableContentStyles.expanded)
    expect(expander).toHaveAttribute('aria-label', 'Expand row')
    await userEvent.keyboard(' ')
    expect(screen.getByTestId('custom-expandable-content')).toBeInTheDocument()
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('Columns selection', async () => {
    const columns = getColumns({})
    const onCopy = jest.fn()

    const { rerender } = await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={smallDataSet} />)

    expect(screen.queryAllByTestId('cell-copyable-popover').length).toBe(0)

    await act(async () => {
      fireEvent.mouseDown(screen.queryAllByTestId('table-cell')[0], {})
    })

    expect(screen.queryAllByTestId('table-cell')[0].getAttribute('class')?.includes(cellStyles.selected)).toBeFalsy()

    rerender(<Table data-test="table-test" columns={columns} onCopy={onCopy} data={smallDataSet} />)
    await act(async () => {
      fireEvent.mouseDown(screen.queryAllByTestId('table-cell')[0], {})
    })

    expect(screen.queryAllByTestId('table-cell')[0].getAttribute('class')?.includes(cellStyles.selected)).toBeTruthy()
    expect(screen.queryAllByTestId('cell-copyable-popover').length).toBe(0)

    await act(async () => {
      fireEvent.doubleClick(screen.queryAllByTestId('table-cell')[0], {})
    })

    expect(screen.queryAllByTestId('cell-copyable-popover').length).toBe(1)
  })

  describe('Initial state', () => {
    it('hidden columns', async () => {
      const columns = getColumns({})

      await renderAndCheckA11Y(
        <Table
          data-test="table-test"
          columns={columns}
          data={smallDataSet}
          initialState={{
            hiddenColumns: ['name'],
          }}
        />,
      )

      expect(screen.queryByRole('cell', { name: smallDataSet[0].name })).not.toBeInTheDocument()
    })

    it('columns order', async () => {
      const rowData = smallDataSet[0]
      const initialRowName = `${rowData.id} ${rowData.name} ${rowData.age} ${rowData.visits} ${rowData.status}`
      const reorderedRowName = `${rowData.name} ${rowData.id} ${rowData.age} ${rowData.status} ${rowData.visits}`

      await renderAndCheckA11Y(
        <Table
          data-test="table-test"
          columns={getColumns({})}
          data={smallDataSet}
          initialState={{
            columnOrder: ['name', 'ID', 'age', 'status', 'visits'],
          }}
        />,
      )

      expect(screen.queryByRole('row', { name: initialRowName })).not.toBeInTheDocument()
      expect(screen.queryByRole('row', { name: reorderedRowName })).toBeInTheDocument()
    })

    it('sorting', async () => {
      const { container } = await renderAndCheckA11Y(
        <Table
          data-test="table-test"
          columns={getColumns({})}
          data={smallDataSet}
          initialState={{
            sortBy: [
              {
                id: 'name',
              },
            ],
          }}
        />,
      )

      expect(container.querySelector('[aria-sort="ascending"]')).toBeInTheDocument()
      expect(within(container.querySelector('[aria-sort="ascending"]')!).queryByText('Name')).toBeInTheDocument()
    })
  })

  it('should reset page index when new data length is smaller than the current index', async () => {
    const columns = getColumns({})

    const { container, rerender } = await renderAndCheckA11Y(<Table data-test="table-test" columns={columns} data={bigDataSet} />, {
      axeOptions,
    })

    const buttons = screen.getAllByTestId('pagination-buttons-go-to-page')
    let activeButton = container.querySelector(`.${paginationStyles.selected}`)

    expect(activeButton).toBeInTheDocument()
    expect(activeButton).toHaveTextContent('1')

    await userEvent.click(buttons[2])

    activeButton = container.querySelector(`.${paginationStyles.selected}`)

    expect(activeButton).toBeInTheDocument()
    expect(activeButton).toHaveTextContent('100')

    await act(async () => {
      rerender(<Table data-test="table-test" columns={columns} data={[...bigDataSet]} />)
    })

    activeButton = container.querySelector(`.${paginationStyles.selected}`)

    expect(activeButton).toBeInTheDocument()
    expect(activeButton).toHaveTextContent('100')

    await act(async () => {
      rerender(<Table data-test="table-test" columns={columns} data={bigDataSet.slice(bigDataSet.length / 2)} />)
    })

    activeButton = container.querySelector(`.${paginationStyles.selected}`)

    expect(activeButton).toBeInTheDocument()
    expect(activeButton).toHaveTextContent('50')
  })
})
