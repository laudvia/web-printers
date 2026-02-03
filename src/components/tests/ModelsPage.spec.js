import ModelsPage from '@/views/ModelsPage.vue'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'

describe('Тестирование инициализации модели & Отрисовки списка и сообщения о пустоте & Сортировки и отображения & Удаления из списка', () => {
  let wrapper

  const models = [
    {
      id: '1',
      name: 'Model A',
      plasticLength: 1337,
      printingTime: 10,
      createdAt: '2024-12-20T02:52:52.527Z',
      status: 'created',
    },
    {
      id: '2',
      name: 'Model B',
      plasticLength: 228,
      printingTime: 20,
      createdAt: '2024-12-20T01:52:52.527Z',
      status: 'created',
    },
    {
      id: '3',
      name: 'Model C',
      plasticLength: 666,
      printingTime: 30,
      createdAt: '2024-12-20T03:52:52.527Z',
      status: 'created',
    },
    {
      id: '4',
      name: 'Model A',
      plasticLength: 1337,
      printingTime: 10,
      createdAt: '2024-12-20T02:52:52.527Z',
      status: 'printing',
    },
    {
      id: '5',
      name: 'Model B',
      plasticLength: 228,
      printingTime: 20,
      createdAt: '2024-12-20T01:52:52.527Z',
      status: 'printing',
    },
    {
      id: '6',
      name: 'Model C',
      plasticLength: 666,
      printingTime: 30,
      createdAt: '2024-12-20T03:52:52.527Z',
      status: 'printing',
    },
    {
      id: '7',
      name: 'Model A',
      plasticLength: 1337,
      printingTime: 10,
      createdAt: '2024-12-20T02:52:52.527Z',
      status: 'done',
    },
    {
      id: '8',
      name: 'Model B',
      plasticLength: 228,
      printingTime: 20,
      createdAt: '2024-12-20T01:52:52.527Z',
      status: 'done',
    },
    {
      id: '9',
      name: 'Model C',
      plasticLength: 666,
      printingTime: 30,
      createdAt: '2024-12-20T03:52:52.527Z',
      status: 'done',
    },
  ]

  beforeEach(() => {
    wrapper = mount(ModelsPage, {
      data() {
        return {
          models,
        }
      },
    })
  })

  it('проверяет правильность инициализации новой модели', () => {
    const newModel = wrapper.vm.newModel

    // Метод toHaveProperty проверяет, что объект имеет определенное свойство с заданным именем
    expect(newModel).toHaveProperty('name')
    expect(newModel.name).toBe('')

    expect(newModel).toHaveProperty('plasticLength')
    expect(newModel.plasticLength).toBe('')

    expect(newModel).toHaveProperty('printingTime')
    expect(newModel.printingTime).toBe('')

    expect(newModel).toHaveProperty('createdAt')
    // Метод not.toBe используется для проверки, что значение строго равняется ожидаемому (проверяется по типу и значению).
    expect(new Date(newModel.createdAt).toString()).not.toBe('Invalid Date')

    expect(newModel).toHaveProperty('status')
    expect(newModel.status).toBe('created')
  })





  it('Отображает сообщение о пустоте (созданные)', async () => {
    wrapper.vm.models = []

    // $nextTick — это метод, предоставляемый Vue, позволяет выполнить функцию после того, как все изменения данных и обновления DOM были обработаны.
    await wrapper.$nextTick

    expect(wrapper.find('.empty-message').text()).toContain(
      'Список созданных моделей пуст. Добавьте новую модель.',
    )
  })


  it('Отображает сообщение о пустоте (в печати)', async () => {
    wrapper.vm.models = []

    await wrapper.$nextTick

    // Метод find используется для поиска элементов в компоненте. Он находит первый элемент, соответствующий переданному CSS-селектору.
    expect(wrapper.find('.empty-message.printing').text()).toContain('Список пуст.')
  })


  it('Отображает сообщение о пустоте (готовые)', async () => {
    wrapper.vm.models = []

    await wrapper.$nextTick

    // Метод toContain проверяет, содержит ли строка, массив или другой коллекционный тип указанное значение.
    expect(wrapper.find('.empty-message.done').text()).toContain('Список пуст.')
  })





  it('Сортирует по имени (созданные)', () => {
    wrapper.vm.sortBy('name', 'created')

    expect(wrapper.vm.sortedCreatedModels[0].name).toBe('Model A')
    expect(wrapper.vm.sortedCreatedModels[1].name).toBe('Model B')
    expect(wrapper.vm.sortedCreatedModels[2].name).toBe('Model C')
  })


  it('Сортирует по дате (созданные)', () => {
    wrapper.vm.sortBy('createdAt', 'created')

    expect(wrapper.vm.sortedCreatedModels[0].name).toBe('Model B')
    expect(wrapper.vm.sortedCreatedModels[1].name).toBe('Model A')
    expect(wrapper.vm.sortedCreatedModels[2].name).toBe('Model C')
  })


  it('Сортирует по длине пластика (созданные)', () => {
    wrapper.vm.sortBy('plasticLength', 'created')

    expect(wrapper.vm.sortedCreatedModels[0].name).toBe('Model B')
    expect(wrapper.vm.sortedCreatedModels[1].name).toBe('Model C')
    expect(wrapper.vm.sortedCreatedModels[2].name).toBe('Model A')
  })


  it('Сортирует по имени (в печати)', () => {
    wrapper.vm.sortBy('name', 'printing')

    expect(wrapper.vm.sortedPrintingModels[0].name).toBe('Model A')
    expect(wrapper.vm.sortedPrintingModels[1].name).toBe('Model B')
    expect(wrapper.vm.sortedPrintingModels[2].name).toBe('Model C')
  })


  it('Сортирует по дате (в печати)', () => {
    wrapper.vm.sortBy('createdAt', 'printing')

    expect(wrapper.vm.sortedPrintingModels[0].name).toBe('Model B')
    expect(wrapper.vm.sortedPrintingModels[1].name).toBe('Model A')
    expect(wrapper.vm.sortedPrintingModels[2].name).toBe('Model C')
  })


  it('Сортирует по длине пластика (в печати)', () => {
    wrapper.vm.sortBy('plasticLength', 'printing')

    expect(wrapper.vm.sortedPrintingModels[0].name).toBe('Model B')
    expect(wrapper.vm.sortedPrintingModels[1].name).toBe('Model C')
    expect(wrapper.vm.sortedPrintingModels[2].name).toBe('Model A')
  })

  it('Сортирует по имени (готовые)', () => {
    wrapper.vm.sortBy('name', 'done')

    expect(wrapper.vm.sortedCompletedModels[0].name).toBe('Model A')
    expect(wrapper.vm.sortedCompletedModels[1].name).toBe('Model B')
    expect(wrapper.vm.sortedCompletedModels[2].name).toBe('Model C')
  })


  it('Сортирует по дате (готовые)', () => {
    wrapper.vm.sortBy('createdAt', 'done')

    expect(wrapper.vm.sortedCompletedModels[0].name).toBe('Model B')
    expect(wrapper.vm.sortedCompletedModels[1].name).toBe('Model A')
    expect(wrapper.vm.sortedCompletedModels[2].name).toBe('Model C')
  })


  it('Сортирует по длине пластика (готовые)', () => {
    wrapper.vm.sortBy('plasticLength', 'done')

    expect(wrapper.vm.sortedCompletedModels[0].name).toBe('Model B')
    expect(wrapper.vm.sortedCompletedModels[1].name).toBe('Model C')
    expect(wrapper.vm.sortedCompletedModels[2].name).toBe('Model A')
  })



  // it('Удаляет модель', async () => {
  //   await wrapper.vm.deleteModel({ status: 'created', id: wrapper.vm.models[0].id })
  //   expect(wrapper.vm.models.length).toBe(8)
  // })



  it('Удаляет модель', async () => {
    const deleteButton = wrapper.findAll('button').filter(button => button.text() === 'Удалить модель')
    await deleteButton[0].trigger('click')

    expect(wrapper.vm.models.length).toBe(8)
  })


})
