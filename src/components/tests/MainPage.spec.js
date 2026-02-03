import HomeView from '@/views/HomeView.vue'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('Тестирование отрисовки принтеров, очередей, % и ошибок', () => {
  let wrapper

  beforeEach(() => {
    wrapper = mount(HomeView, {
      data() {
        return {
          printers: [
            {
              id: 'printer1',
              brand: 'Picaso',
              modelNumber: 'DLP 3D',
              printSpeed: 50,
              isPrinting: false,
              queue: [],
              plastic: {
                id: 'plastic1',
                material: 'PLA',
                color: 'Red',
                length: 1000,
              },
              error: null,
            },
          ],
          models: [
            {
              id: 'model1',
              name: 'Pyramide',
              plasticLength: 100,
              status: 'created',
              progress: 0,
              inQueue: false,
            },
          ],
        }
      },
    })
  })


  it('Проверьте отрисовку принтеров, очередей', async () => {
    const printer = wrapper.vm.printers[0]
    const model = wrapper.vm.models[0]

    wrapper.vm.addToQueue(model, printer)

    await expect(wrapper.vm.printers[0].queue[0]).toBe(model)

    await expect(wrapper.vm.models[0].inQueue).toBe(true)
  })


  it('Отображается процент печати', async () => {
    const printer = wrapper.vm.printers[0]
    const model = wrapper.vm.models[0]

    wrapper.vm.addToQueue(model, printer)
    wrapper.vm.models[0].progress = 50

    await expect(wrapper.vm.models[0].progress).toBe(50)

    wrapper.vm.isPrinting = true

    expect(wrapper.text()).toContain('50%')
  })


  it('Отображение ошибки если не выбран пластик', async () => {
    const printer = wrapper.vm.printers[0]
    // vi.spyOn — это метод, используемый для создания шпионов (spies) на методах или функциях.
    // Создает шпион на методе console.error, позволяя отслеживать, как часто он вызывается, с какими аргументами и т.д.
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    printer.plastic = null

    wrapper.vm.addPlasticToPrinter(printer)

    expect(consoleErrorSpy).toHaveBeenCalledWith('Выберите пластик перед установкой!')
  })


  it('Отображение ошибки если не выбрана модель', async () => {
    const printer = wrapper.vm.printers[0]
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    wrapper.vm.addModelToPrinterQueue(printer)

    expect(consoleErrorSpy).toHaveBeenCalledWith('Выберите модель перед добавлением в очередь.')
  })


})
