import TaskMapper from "../../core/mapper/entity/task-mapper";
import {SingleRawTask, Task} from "../../core/model/task";
import {FullRawTask, FullTaskEntity, MinimalRawTask, MinimalTaskEntity} from "../mock/model/task.mocks";

/** The fields that are nullable in SingleRawTask, and optional in Task. */
const nullableKeys: (keyof SingleRawTask & keyof Task)[] = ['description', 'difficulty', 'time', 'updatedAt']

/**
 * @see TaskMapper
 */
describe('Task Mapper', () => {
  let mapper: TaskMapper;

  beforeEach(() => {
    // Stateless class without dependencies: no need for the TestBed.
    mapper = new TaskMapper()
  })

  describe('toTask (raw -> entity)', () => {
    it('should keep every value when nothing is null', () => {
      expect(mapper.toTask(FullRawTask)).toEqual(FullTaskEntity)
    });

    it('should convert every null field to undefined', () => {
      expect(mapper.toTask(MinimalRawTask)).toEqual(MinimalTaskEntity)
    });

    it.each(nullableKeys)('should convert a null "%s" to undefined, and only this one', (key) => {
      const raw: SingleRawTask = {...FullRawTask, [key]: null}

      const result: Task = mapper.toTask(raw)

      expect(result[key]).toBeUndefined()
      expect(result).toEqual({...FullTaskEntity, [key]: undefined})
    });

    it('should keep falsy but non-null values (0, empty string)', () => {
      const raw: SingleRawTask = {...FullRawTask, description: '', difficulty: 0, time: 0}

      const result: Task = mapper.toTask(raw)

      expect(result.description).toBe('')
      expect(result.difficulty).toBe(0)
      expect(result.time).toBe(0)
    });

    it('should not modify the given raw task, and return a new object', () => {
      const raw: SingleRawTask = {...MinimalRawTask}

      const result: Task = mapper.toTask(raw)

      expect(raw).toStrictEqual(MinimalRawTask)
      expect(result).not.toBe(raw)
    });
  })

  describe('toRawTask (entity -> raw)', () => {
    it('should keep every value when nothing is undefined', () => {
      expect(mapper.toRawTask(FullTaskEntity)).toEqual(FullRawTask)
    });

    it('should convert every absent field to null', () => {
      const result: SingleRawTask = mapper.toRawTask(MinimalTaskEntity)

      // toStrictEqual: undefined and null are different, the API expects null.
      expect(result).toStrictEqual(MinimalRawTask)
    });

    it.each(nullableKeys)('should convert an absent "%s" to null', (key) => {
      const task: Task = {...FullTaskEntity}
      delete task[key]

      expect(mapper.toRawTask(task)[key]).toBeNull()
    });

    it('should not modify the given task, and return a new object', () => {
      const task: Task = {...MinimalTaskEntity}

      const result: SingleRawTask = mapper.toRawTask(task)

      expect(task).toStrictEqual(MinimalTaskEntity)
      expect(result).not.toBe(task)
    });
  })

  describe('round trip', () => {
    it.each([
      {caseName: 'every field filled', raw: FullRawTask},
      {caseName: 'every nullable field null', raw: MinimalRawTask},
    ])('should give back the same raw task after toTask then toRawTask ($caseName)', ({raw}) => {
      expect(mapper.toRawTask(mapper.toTask(raw))).toStrictEqual(raw)
    });
  })
})
