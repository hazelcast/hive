import { readFileSync } from 'fs'
import { resolve } from 'path'

import * as hive from '../src'

describe('package metadata', () => {
  it('retains CSS files as side effects without disabling JavaScript tree-shaking', () => {
    const packageJson = JSON.parse(readFileSync(resolve(__dirname, '../package.json'), 'utf8')) as {
      sideEffects: false | string[]
      files: string[]
    }

    expect(packageJson.sideEffects).toEqual(['**/*.css'])
    expect(packageJson.files).toContain('styles')
  })

  it('exports the current navigation without the legacy sidebar components', () => {
    expect(hive.SideNavigation).toBeDefined()
    expect(hive.SideNavigationItem).toBeDefined()
    expect(hive.SideNavigationSection).toBeDefined()
    expect(hive.SideNavigationExpandableSection).toBeDefined()
    expect(hive).not.toHaveProperty('AppSidebarItem')
    expect(hive).not.toHaveProperty('AppSidebarSection')
    expect(hive).not.toHaveProperty('AppSidebarFavorites')
    expect(hive).not.toHaveProperty('AppSidebarMenuItemCounter')
  })
})
