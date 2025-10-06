import { registerApplication, start } from 'single-spa'
import {
  constructApplications,
  constructRoutes,
  constructLayoutEngine
} from 'single-spa-layout'

const routes = constructRoutes({
  routes: [
    {
      type: 'route',
      path: 'tickets',
      routes: [
        {
          type: 'application',
          name: '@organization/react-app',
          props: { basename: '/tickets' }
        }
      ],
      default: false
    }
  ]
})

const applications = constructApplications({
  routes,
  loadApp: async ({ name }) => {
    try {
      return await import(/* @vite-ignore */ name as string)
    } catch (e) {
      console.error(`Failed to upload ${name}`, e)

      return {
        bootstrap: () => Promise.resolve(),
        mount: () => Promise.resolve(),
        unmount: () => Promise.resolve()
      }
    }
  }
})

const layoutEngine = constructLayoutEngine({ routes, applications })

applications.forEach(registerApplication)
layoutEngine.activate()

start()
