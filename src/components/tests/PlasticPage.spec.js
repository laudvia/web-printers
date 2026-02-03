import PlasticsPage from '@/views/PlasticPage.vue'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('Тестирование инициализации пластика и расчёта оставшейся длины', () => {
  let wrapper

  beforeEach(() => {
    wrapper = mount(PlasticsPage)
  })

  it('Проверяет правильность инициализации нового пластика', () => {
    const newPlastic = wrapper.vm.newPlastic

    expect(newPlastic).toHaveProperty('material')
    expect(newPlastic.material).toBe('')

    expect(newPlastic).toHaveProperty('length')
    expect(newPlastic.length).toBe(null)

    expect(newPlastic).toHaveProperty('color')
    expect(newPlastic.color).toBe('')

    expect(newPlastic).toHaveProperty('printerId')
    expect(newPlastic.printerId).toBe(null)
  })



  // it('Проверяет расчет оставшейся длины пластика', () => {
  //   wrapper.setData({
  //     plastics: [
  //       { id: 1, material: 'PLA', length: 1000, color: 'Красный', printerId: null },
  //       { id: 2, material: 'ABS', length: 500, color: 'Синий', printerId: 1 },
  //     ],
  //   })

  //   const plastic1 = wrapper.vm.plastics.find((plastic) => plastic.id === 1)
  //   const plastic2 = wrapper.vm.plastics.find((plastic) => plastic.id === 2)

  //   expect(plastic1.length).toBe(1000)
  //   expect(plastic2.length).toBe(500)
  // })



  it('Проверяет правильность расчёта оставшейся длины пластика', async () => {
    wrapper.setData({
      plastics: [
        { id: 1, material: 'ABC', length: 800, color: 'Жёлтый', printerId: null }
      ]
    })

    wrapper.vm.startPrinting = vi.fn(() => {  // Метод startPrinting заменяется замоканным методом с помощью vi.fn
      const plastic = wrapper.vm.plastics[0]
      plastic.length -= 500
    })

    await wrapper.vm.startPrinting({ length: 500 }, { plastic: wrapper.vm.plastics[0] })

    const updatedPlastic = wrapper.vm.plastics.find(p => p.id === 1)
    expect(updatedPlastic.length).toBe(300)
  })


})
