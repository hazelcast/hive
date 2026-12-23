import React, { useCallback, useMemo, useRef, useState } from 'react'
import { logger } from '../src'
import { Meta, StoryObj } from '@storybook/react-webpack5'
import { expect, userEvent, within } from 'storybook/test'
import { Edit2, GitBranch } from 'react-feather'

import { PaginationChangeProps, Table, TableProps } from '../src/components/Table/Table'
import { getColumns, Person } from '../__tests__/components/Table/utils'
import { bigDataSet, smallDataSet, smallDataSetWithSubRows } from '../__tests__/components/Table/consts'
import { Badge, Button, Card, IconButton, Link, SimpleTable, TextField } from '../src'
import { ColumnType, SortingRule } from '../src/components/Table/tableTypes'

import storyStyles from './TextField.stories.module.css'
import styles from './utils.module.css'
import tableStoryStyles from './Table.stories.module.css'

export default {
  title: 'Components/Table',
  component: Table,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/file/8mVm6LTbp2Z0RaWWjTZoft/%F0%9F%90%9DHIVE-Hazelcast-Design-System?node-id=34348%3A5000',
    },
  },
  args: {
    columns: getColumns({}),
    data: smallDataSet,
    disableSortBy: true,
    hidePagination: true,
  },
} as Meta<TableProps<Person>>

type Story = StoryObj<TableProps<Person>>

const expectStylesWithoutTestAttributes = async (container: HTMLElement, elements: Element[]) => {
  const attributes = Array.from(
    container.querySelectorAll('[data-test]'),
    (element) => [element, element.getAttribute('data-test')] as const,
  )
  const stylesFor = (element: Element) => {
    const style = getComputedStyle(element)
    return [
      style.color,
      style.backgroundColor,
      style.borderTopWidth,
      style.borderBottomWidth,
      style.borderLeftWidth,
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.paddingLeft,
    ]
  }
  const before = elements.map(stylesFor)

  try {
    attributes.forEach(([element]) => element.removeAttribute('data-test'))
    await expect(elements.map(stylesFor)).toEqual(before)
  } finally {
    attributes.forEach(([element, value]) => {
      if (value !== null) element.setAttribute('data-test', value)
    })
  }
}

export const Default: Story = {}

export const ConsistentZeros: Story = {
  render: () => (
    <>
      <Table
        columns={[
          { Header: 'Address 0', accessor: 'address', Footer: 'Total 0' },
          { Header: 'Size', accessor: 'size' },
          { Header: 'Latency', accessor: 'latency' },
          { Header: 'Count', accessor: 'count' },
          { Header: 'Link', accessor: 'link', Cell: ({ value }) => <Link href="#member">{value}</Link> },
          { Header: 'Text', accessor: 'text' },
        ]}
        data={[{ address: '10.0.0.1', size: '0 B', latency: '0ms', count: 0, link: '10.0.0.2', text: 'Text 0' }]}
        hidePagination
      />
      <SimpleTable>
        <SimpleTable.Header>
          <SimpleTable.Row>
            <SimpleTable.ColumnHeaderCell>Simple header 0</SimpleTable.ColumnHeaderCell>
            <SimpleTable.ColumnHeaderCell>Value</SimpleTable.ColumnHeaderCell>
          </SimpleTable.Row>
        </SimpleTable.Header>
        <SimpleTable.Body>
          <SimpleTable.Row>
            <SimpleTable.RowHeaderCell>Member 0</SimpleTable.RowHeaderCell>
            <SimpleTable.Cell>10.0.0.3</SimpleTable.Cell>
          </SimpleTable.Row>
        </SimpleTable.Body>
        <SimpleTable.Footer>
          <SimpleTable.Row>
            <SimpleTable.Cell>Simple footer 0</SimpleTable.Cell>
            <SimpleTable.Cell />
          </SimpleTable.Row>
        </SimpleTable.Footer>
      </SimpleTable>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await document.fonts.ready
    const values = [
      'Address 0',
      '10.0.0.1',
      '0 B',
      '0ms',
      '0',
      '10.0.0.2',
      'Text 0',
      'Total 0',
      'Simple header 0',
      'Member 0',
      '10.0.0.3',
      'Simple footer 0',
    ]
    const reference = getComputedStyle(canvas.getByText(values[0]))
    for (const value of values) {
      const style = getComputedStyle(canvas.getByText(value))
      await expect(style.fontFamily).toBe(reference.fontFamily)
      await expect(style.fontVariantNumeric).toContain('slashed-zero')
    }
  },
}

export const Empty: Story = {
  args: {
    data: [],
  },
}

export const Loading: Story = {
  args: {
    loading: true,
  },
}

export const WithFooter: Story = {
  args: {
    columns: getColumns({ withFooter: true }),
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const footerRow = canvasElement.querySelector('[data-test="table-footer-row-group"] [data-test="table-cell-row"]')!
    await expect(getComputedStyle(footerRow).borderTopWidth).toBe('1px')
    await expectStylesWithoutTestAttributes(canvasElement, [footerRow])
  },
}

export const WithHiddenHeader: Story = {
  args: {
    hideHeader: true,
  },
}

export const WithClickableRows: Story = {
  args: {
    onRowClick: (row) => {
      logger.log(`You just clicked (or pressed) row: ${row.original.name}`)
    },
  },
}

export const WithClickableAnchorRows: Story = {
  args: {
    getHref: (row) => {
      logger.log(`You just clicked (or pressed) row: ${row.original.name}. You can use row info to generate href!`)
      return `#${row.id}`
    },
  },
}

type Group = { name: string; size: number; status: string; placement: string }

const groups: Group[] = [
  { name: 'default', size: 3, status: 'Healthy', placement: 'Zone A' },
  { name: 'Group 2', size: 3, status: 'Healthy', placement: 'Zone B' },
  { name: 'Group 3', size: 0, status: 'Warning', placement: 'Zone A' },
  { name: 'Group 4', size: 5, status: 'Healthy', placement: 'Zone A' },
]

const groupColumns: ColumnType<Group>[] = [
  { Header: 'Group Name', accessor: 'name' },
  { Header: 'Group Size', accessor: 'size', align: 'right' },
  {
    Header: 'Group Status',
    accessor: 'status',
    Cell: ({ value }) => <Badge type={value === 'Healthy' ? 'success' : 'warning'} content={value} />,
  },
  { Header: 'Leader Placement', accessor: 'placement' },
  {
    Header: 'Actions',
    id: 'actions',
    width: 100,
    disableSortBy: true,
    disableResizing: true,
    Cell: ({ row }) => (
      <IconButton
        variant="ghost"
        color="secondary"
        icon={Edit2}
        ariaLabel={`Edit ${row.original.name}`}
        tooltip="Edit group"
        onClick={() => logger.log(`Edit ${row.original.name}`)}
      />
    ),
  },
]

const TableWithToolbar = ({
  variant = 'surface',
  data = groups,
  noDataDescription,
}: {
  variant?: 'ghost' | 'surface'
  data?: Group[]
  noDataDescription?: string
}) => {
  const [query, setQuery] = useState('')

  return (
    <Table
      variant={variant}
      title="CP Group Metrics"
      headingIcon={GitBranch}
      description="Configured group size, status and leader placement."
      actions={
        <Button variant="outlined" color="secondary" onClick={() => logger.log('Export report')}>
          Export Report
        </Button>
      }
      search={{ value: query, onChange: setQuery, ariaLabel: 'Search groups', placeholder: 'Search groups...' }}
      searchValue={query}
      columns={groupColumns}
      data={data}
      noDataDescription={noDataDescription}
      hidePagination
    />
  )
}

export const WithToolbar: Story = {
  render: () => <TableWithToolbar />,
}

export const EmptyWithToolbar: Story = {
  render: () => <TableWithToolbar data={[]} noDataDescription="Groups will appear here when available." />,
}

export const EmbeddedInCard: Story = {
  render: () => (
    <Card variant="bordered">
      <TableWithToolbar variant="ghost" />
    </Card>
  ),
}

export const OnSurfaces: Story = {
  render: () => (
    <div data-testid="surface-preview" className={tableStoryStyles.surfacePreview}>
      <TableWithToolbar />
      <div data-testid="regular">
        <Table
          columns={getColumns({})}
          data={smallDataSet.slice(0, 3)}
          disableSortBy
          hidePagination
          onRowClick={() => {}}
          onCopy={() => {}}
        />
      </div>
      <div data-testid="linked">
        <Table columns={getColumns({})} data={smallDataSet.slice(0, 3)} disableSortBy hidePagination getHref={(row) => `#${row.id}`} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement)
    const surface = canvas.getByTestId('surface-preview')
    const surfaceTable = surface.querySelector('[data-test="table-wrapper"]')!
    const headerRow = surfaceTable.querySelector('[data-test="table-header-row"]')!
    const radius = getComputedStyle(surfaceTable).borderTopLeftRadius
    const cells = surfaceTable.querySelector('[data-test="table-cell-row"]')!.querySelectorAll('[data-test="table-cell"]')
    const canvasForFont = document.createElement('canvas')
    canvasForFont.width = 100
    canvasForFont.height = 140
    const context = canvasForFont.getContext('2d', { willReadFrequently: true })!
    const numeralHeight = (element: Element) => {
      const { fontFamily, fontSize, fontWeight } = getComputedStyle(element)
      context.font = `${fontWeight} ${fontSize} ${fontFamily}`
      const metrics = context.measureText('0123456789')
      return metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent
    }

    await document.fonts.ready
    await expect(getComputedStyle(surface).colorScheme).toBe(getComputedStyle(document.documentElement).colorScheme)
    await expect(Math.abs(numeralHeight(cells[0]) - numeralHeight(cells[1]))).toBeLessThan(0.5)
    await expect([...document.fonts].some((font) => font.family === 'HIVE Table Mono' && font.status === 'loaded')).toBe(true)
    const localFont = new FontFace(
      'HIVE Table Local Probe',
      "local('Menlo-Regular'), local('Menlo Regular'), local('Consolas'), local('Consolas Regular')",
    )
    try {
      await localFont.load()
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'NetworkError')) throw error
    }
    if (localFont.status === 'loaded') {
      document.fonts.add(localFont)
      try {
        context.font = `100px ${getComputedStyle(cells[1]).fontFamily}`
        const numericWidth = context.measureText('0123456789A@%').width
        context.font = '100px "HIVE Table Local Probe"'
        await expect(context.measureText('0123456789A@%').width).toBeCloseTo(numericWidth, 3)
      } finally {
        document.fonts.delete(localFont)
      }
    }
    context.font = `100px ${getComputedStyle(cells[1]).fontFamily}`
    context.fillText('0', 10, 110)
    const zero = context.measureText('0')
    const left = 10 - zero.actualBoundingBoxLeft
    const top = 110 - zero.actualBoundingBoxAscent
    const width = zero.actualBoundingBoxLeft + zero.actualBoundingBoxRight
    const height = zero.actualBoundingBoxAscent + zero.actualBoundingBoxDescent
    for (const [x, y] of [
      [0.6, 0.3],
      [0.4, 0.6],
    ]) {
      await expect(context.getImageData(Math.round(left + width * x), Math.round(top + height * y), 1, 1).data[3]).toBeGreaterThan(80)
    }
    await expect(getComputedStyle(headerRow).borderTopLeftRadius).toBe(radius)
    await expect(getComputedStyle(headerRow).borderTopRightRadius).toBe(radius)
    await expect(getComputedStyle(headerRow).borderBottomLeftRadius).toBe('0px')
    await expect(getComputedStyle(headerRow).borderBottomRightRadius).toBe('0px')
    for (const kind of ['regular', 'linked'] as const) {
      const table = within(surface).getByTestId(kind)
      const content = table.querySelector('[data-test="table-content"]')!
      const rows = content.querySelectorAll('[data-test="table-cell-row"]')
      const oddCell = rows[0].querySelector('[data-test="table-cell"]')!
      const evenCell = rows[1].querySelector('[data-test="table-cell"]')!
      const oddBackground = getComputedStyle(oddCell).backgroundColor
      const evenBackground = getComputedStyle(evenCell).backgroundColor

      await expect(getComputedStyle(oddCell).colorScheme).toBe(getComputedStyle(document.documentElement).colorScheme)
      await expect(oddCell.getBoundingClientRect().height).toBe(40)
      await expect(table.querySelector('[data-test="table-header-container"]')!.getBoundingClientRect().height).toBe(40)
      await expect(evenBackground).toBe(oddBackground)
      await expect(getComputedStyle(rows[0]).borderBottomWidth).toBe('0px')
      await expect(getComputedStyle(rows[1]).borderTopWidth).toBe('1px')
      await expect(getComputedStyle(rows[rows.length - 1]).borderBottomWidth).toBe('0px')
      await userEvent.hover(rows[0])
      const header = table.querySelector('[data-test="table-header-row"]')!
      const firstHeader = header.firstElementChild!
      const lastHeader = header.lastElementChild!
      await expectStylesWithoutTestAttributes(table, [
        header,
        firstHeader,
        firstHeader.firstElementChild!,
        lastHeader,
        lastHeader.firstElementChild!,
        rows[0],
        rows[1],
      ])
      await userEvent.unhover(rows[0])

      if (kind === 'regular') {
        await userEvent.click(evenCell)
        await expect(getComputedStyle(evenCell).backgroundColor).not.toBe(evenBackground)
      }
    }
  },
}

export const Sortable: Story = {
  args: {
    disableSortBy: false,
  },
}

export const WithUncontrolledPagination: Story = {
  args: {
    data: bigDataSet.slice(0, 15),
    hidePagination: false,
  },
}

export const WithControlledPagination = () => {
  const columns = useMemo(() => getColumns({}), [])
  const defaultPageSize = 10
  const pageSizeOptions = [5, 10, 15]

  const [loading, setLoading] = useState<boolean>(false)
  // We'll start our table with initial data
  const [data, setData] = useState<Person[]>(bigDataSet.slice(0, 10))
  // Since we don't have real server here, we'll fake total page count.
  const [pageCount, setPageCount] = useState<number>(Math.ceil(bigDataSet.length / defaultPageSize))
  const fetchIdRef = useRef<number>(0)
  const firstUpdate = useRef(true)

  // This will get called when the table needs new data.
  const onPaginationChange = useCallback(({ pageSize, pageIndex }: PaginationChangeProps) => {
    if (firstUpdate.current) {
      firstUpdate.current = false
      return
    }

    // Give this fetch an ID
    const fetchId = ++fetchIdRef.current

    setLoading(true)

    // Let's simulate server delay
    setTimeout(() => {
      // Only update the data if this is the latest fetch
      if (fetchId === fetchIdRef.current) {
        const startRow = pageSize * pageIndex
        const endRow = startRow + pageSize
        setData(bigDataSet.slice(startRow, endRow))
        setPageCount(Math.ceil(bigDataSet.length / pageSize))
        setLoading(false)
      }
    }, 750)
  }, [])

  return (
    <Table
      columns={columns}
      data={data}
      onPaginationChange={onPaginationChange}
      loading={loading}
      manualPagination
      pageCount={pageCount}
      defaultPageSize={defaultPageSize}
      disableSortBy
      paginationOptions={{
        pageSizeOptions,
      }}
    />
  )
}

export const WithControlledSorting = () => {
  const columns = useMemo(() => getColumns({}), [])

  const [loading, setLoading] = useState<boolean>(false)
  // We'll start our table with initial data
  const [data, setData] = useState<Person[]>(bigDataSet.slice(0, 10))
  // Since we don't have real server here, we'll fake total page count.
  const fetchIdRef = useRef<number>(0)
  const firstUpdate = useRef(true)

  // This will get called when the table needs new data.
  const onSortingChange = useCallback((sortBy: SortingRule[]) => {
    if (firstUpdate.current) {
      firstUpdate.current = false
      return
    }
    if (sortBy.length === 0) {
      setData(bigDataSet)
      return
    }

    // Give this fetch an ID
    const fetchId = ++fetchIdRef.current

    setLoading(true)

    // Let's simulate server delay
    setTimeout(() => {
      // Only update the data if this is the latest fetch
      if (fetchId === fetchIdRef.current) {
        const { id, desc: isDescending } = sortBy[0]
        const sortColumn = id as keyof Person
        const newData = [...bigDataSet]
        newData.sort((a, b) =>
          isDescending ? Number(b[sortColumn]) - Number(a[sortColumn]) : Number(a[sortColumn]) - Number(b[sortColumn]),
        )
        setData(newData)
        setLoading(false)
      }
    }, 750)
  }, [])

  return <Table columns={columns} data={data} loading={loading} onSortingChange={onSortingChange} />
}

export const WithGlobalSearch = () => {
  const [searchValue, setSearchValue] = useState('')

  return (
    <>
      <div>
        <TextField
          name="search"
          value={searchValue}
          label="Global Search"
          className={storyStyles.field}
          onChange={(e) => setSearchValue(e.target.value)}
        />
      </div>
      <Table searchValue={searchValue} columns={getColumns({})} data={bigDataSet} disableSortBy />
    </>
  )
}

export const WithCustomStyles: Story = {
  args: {
    columns: getColumns({ withFooter: true }),
    contentClassName: styles.customTableContent,
    headerClassName: styles.customTableHeader,
    footerClassName: styles.customTableFooter,
  },
}

export const WithCustomRowAndCellProps: Story = {
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/file/Xs8yIZDwJ6tw1bMn1lB95Y/Clients-Filtering?node-id=130%3A307',
    },
  },
  args: {
    className: tableStoryStyles.customPropsTable,
    getCustomRowProps: (row) => {
      if (row.original.age < 15) {
        return {
          className: tableStoryStyles.customRow,
        }
      }
      return {}
    },
    getCustomCellProps: (cell) => {
      if (cell.row.original.age < 15) {
        if (cell.column.id === 'age') {
          return {
            warning: 'Younger than 15',
            className: tableStoryStyles.customCell,
          }
        }
        return {
          className: tableStoryStyles.customCell,
        }
      } else if (cell.column.id === 'ID') {
        return {
          className: tableStoryStyles.customAccentCell,
        }
      }
      return {}
    },
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const customCells = Array.from(canvasElement.querySelectorAll(`.${tableStoryStyles.customCell}, .${tableStoryStyles.customAccentCell}`))
    await expect(customCells.length).toBeGreaterThan(0)
    await expectStylesWithoutTestAttributes(canvasElement, customCells)
  },
}

export const WithColumnsSelection: Story = {
  args: {
    columns: getColumns({ withFooter: true }),
    onCopy: (value) => logger.log(value),
  },
}

export const WithColumnsOrdering: Story = {
  args: {
    disableSortBy: false,
    columnsOrdering: true,
  },
}

export const WithExpandableRows: Story = {
  args: {
    data: smallDataSetWithSubRows,
  },
}

const memberColumns = getColumns({})

export const WithExpandableRowsAndCustomContent: Story = {
  args: {
    variant: 'surface',
    title: 'Members',
    columns: [memberColumns[1], memberColumns[0], ...memberColumns.slice(2)],
    data: smallDataSet,
    renderRowSubComponent: ({ original }) => (
      <>
        <div className={tableStoryStyles.detailsTitle}>Member details</div>
        <dl className={tableStoryStyles.details}>
          <div>
            <dt>Membership</dt>
            <dd>{original.status}</dd>
          </div>
          <div>
            <dt>Activity</dt>
            <dd>{original.visits} visits</dd>
          </div>
        </dl>
      </>
    ),
  },
}

export const ScrollableExpandableTable: Story = {
  args: WithExpandableRowsAndCustomContent.args,
  render: (args) => (
    <div className={tableStoryStyles.narrow}>
      <Table {...args} />
    </div>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getAllByRole('button', { name: 'Expand row' })[0])

    const table = canvas.getAllByRole('table')[0]
    const scroller = table.parentElement!
    const header = table.querySelector('[data-test="table-header-container"]')!
    const row = table.querySelector('[data-test="table-cell-row"]')!
    const cell = row.querySelector('[data-test="table-cell"]')!
    const panel = table.querySelector('[data-test="table-expanded-content"]')!
    const headerX = header.getBoundingClientRect().x
    const cellX = cell.getBoundingClientRect().x

    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
    await expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(row.getBoundingClientRect().width))
    await expectStylesWithoutTestAttributes(canvasElement, [row, panel])

    scroller.scrollLeft = 100
    await expect(Math.round(header.getBoundingClientRect().x - headerX)).toBe(-100)
    await expect(Math.round(cell.getBoundingClientRect().x - cellX)).toBe(-100)
    scroller.scrollLeft = 0
  },
}
