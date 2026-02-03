import HomeView from '@/views/HomeView.vue'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'

describe('Тестирование методов запуска печати & Тестирование методов установки и снятия катушки', () => {
  // wrapper - это обёртка над компонентом. Можно обращаться к его данным (wrapper.vm), искать элементы DOM, вызывать методы, проверять состояния.
  let wrapper

  // beforeEach - это хук, выполняет указанный код перед каждым тестом в рамках describe.
  beforeEach(() => {
    // mount — это функция. Cоздает полностью отрендеренный экземпляр компонента для тестирования, включая дочерние компоненты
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

  // it — это метод из vitest, задаёт описание и функцию с тестовой логикой для запуска конкретного теста.
  it('Изменяется статус принтера на "Печать"', async () => {
    const printer = wrapper.vm.printers[0]
    const model = wrapper.vm.models[0]

    await wrapper.vm.startPrinting(model, printer)

    // expect — это функция для выполнения проверок в тестах.
    expect(printer.isPrinting).toBe(true) // toBe — это метод, используемый с expect. Проверяет, что ожидаемое и полученное значения являются идентичными.
  })


  it('Выбрасывается ошибка, если не назначена модель', async () => {
    const printer = wrapper.vm.printers[0]

    wrapper.vm.models = []

    const startPrinting = async () => {
      await wrapper.vm.startPrinting(undefined, printer)
    }
    // rejects.toThrow — это комбинация методов для проверки исключений. Проверяет, выбрасывает ли асинхронная функция ожидаемую ошибку.
    await expect(startPrinting).rejects.toThrow('Не назначена модель для печати')
  })


  it('Выбрасывается ошибка, если не установлена катушка', async () => {
    const printer = wrapper.vm.printers[0]
    const model = wrapper.vm.models[0]

    printer.plastic = null
    const startPrinting = async () => {
      await wrapper.vm.startPrinting(model, printer)
    }

    await expect(startPrinting).rejects.toThrow('Не установлен пластик для печати')
  })





  it('Катушка устанавливается', async () => {
    const printer = wrapper.vm.printers[0]
    const updatedPlastic = {
      id: 'plastic1',
      material: 'PLA',
      color: 'Red',
      length: 1000,
    }

    printer.plastic = null

    wrapper.vm.selectedPlastic = updatedPlastic

    await wrapper.vm.addPlasticToPrinter(printer)

    // toStrictEqual — это метод для проверки эквивалентности объектов или массивов. Проверяет, что два значения идентичны по структуре, типу и содержимому.
    await expect(printer.plastic).toStrictEqual(updatedPlastic)
  })


  it('Нельзя установить вторую катушку', async () => {
    const printer = wrapper.vm.printers[0]

    async function addPlasticToPrinter() {
      await wrapper.vm.addPlasticToPrinter(printer)
    }
    await expect(addPlasticToPrinter).rejects.toThrow('Принтер уже имеет установленный пластик')
  })


  it('Нельзя снять катушку во время печати', async () => {
    const printer = wrapper.vm.printers[0]
    printer.isPrinting = true

    const removePlasticFromPrinter = async () => {
      await wrapper.vm.removePlasticFromPrinter(printer)
    }
    await expect(removePlasticFromPrinter).rejects.toThrow(
      'Невозможно удалить пластик во время печати',
    )
  })


})
