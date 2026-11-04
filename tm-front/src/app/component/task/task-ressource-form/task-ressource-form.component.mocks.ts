import {
  TaskRessourceFormComponent,
  TaskRessourceFormInputPayload,
  TaskRessourceFormPayload,
} from "./task-ressource-form.component";
import {TaskStatus} from "../../../core/enum/model/task-status";
import {ValidationErrorKey} from "../../../core/type/validation-error-key";
import {
  TASK_MAX_DIFFICULTY,
  TASK_MAX_TIME_ESTIMATE,
  TASK_MIN_DIFFICULTY,
  TASK_MIN_TIME_ESTIMATE
} from "../../../core/model/task";

export type TaskFormFields = ReturnType<TaskRessourceFormComponent['taskForm']['getRawValue']>

export type TaskFormCasesSingle = {
  /** Name of the test case. */
  name: string,
  /** Input data for the component to feed */
  initial: TaskRessourceFormInputPayload,
  expected: {
    /** Expected output from the emit event */
    output: TaskRessourceFormPayload,
    /** Expected value in the fields */
    fields: TaskFormFields
  }
}

/**
 * Dict for matching the expected object keys with the "data-testid" in the component's HTML
 * Key is the key in the 'expected' object.
 * Value is the "data-testid" in the component's HTML
 * @see {TaskFormCasesSingle.expected.fields}
 */
export const TEST_ID_KEY_NAME_DICT: Record<keyof TaskFormFields, string> = {
  name: 'input-name-target',
  description: 'input-description-target',
  status: 'input-status-target',
  difficulty: 'input-difficulty-target',
  time: 'input-time-target'
}

/** Names of all the form controls. */
export const TASK_FORM_FIELD_NAMES = Object.keys(TEST_ID_KEY_NAME_DICT) as (keyof TaskFormFields)[]

export type TaskFormTestCases = readonly TaskFormCasesSingle[]

/** Test cases for this file. */
export const TASK_FORM_CASES: TaskFormTestCases = [
  {
    name: 'without a description',
    initial: {
      name: 'i am a task !',
      status: TaskStatus.TODO,
    },
    expected: {
      output: {
        name: 'i am a task !',
        status: TaskStatus.TODO,
      },
      fields: {
        name: 'i am a task !',
        status: TaskStatus.TODO,
        description: '',
        difficulty: null,
        time: null,
      }
    }
  }, {
    name: 'with a valid description',
    initial: {
      name: 'i am another task !',
      status: TaskStatus.IN_REVIEW,
      description: 'I am a description, hello !',
    },
    expected: {
      output: {
        name: 'i am another task !',
        status: TaskStatus.IN_REVIEW,
        description: 'I am a description, hello !',
      },
      fields: {
        name: 'i am another task !',
        status: TaskStatus.IN_REVIEW,
        description: 'I am a description, hello !',
        difficulty: null,
        time: null
      }
    }
  }, {
    name: 'with an empty string as a description',
    initial: {
      name: 'pet the dog',
      status: TaskStatus.DONE,
      description: ''
    },
    expected: {
      output: {
        name: 'pet the dog',
        status: TaskStatus.DONE,
      },
      fields: {
        name: 'pet the dog',
        status: TaskStatus.DONE,
        description: '',
        difficulty: null,
        time: null,
      }
    }
  }, {
    name: 'with undefined as a description',
    initial: {
      name: 'go to the cinema',
      status: TaskStatus.IN_PROGRESS,
      description: undefined
    },
    expected: {
      output: {
        name: 'go to the cinema',
        status: TaskStatus.IN_PROGRESS,
      },
      fields: {
        name: 'go to the cinema',
        status: TaskStatus.IN_PROGRESS,
        description: '',
        difficulty: null,
        time: null,
      }
    }
  }, {
    name: 'with a set difficulty',
    initial: {
      name: 'buy bus tickets',
      status: TaskStatus.TODO,
      description: '',
      difficulty: 11
    },
    expected: {
      output: {
        name: 'buy bus tickets',
        status: TaskStatus.TODO,
        difficulty: 11,
      },
      fields: {
        name: 'buy bus tickets',
        status: TaskStatus.TODO,
        description: '',
        difficulty: 11,
        time: null,
      }
    }
  }, {
    name: 'with a set time estimate',
    initial: {
      name: 'write a story about an australian shepherd',
      status: TaskStatus.TODO,
      description: '',
      time: 6,
    },
    expected: {
      output: {
        name: 'write a story about an australian shepherd',
        status: TaskStatus.TODO,
        time: 6,
      },
      fields: {
        name: 'write a story about an australian shepherd',
        status: TaskStatus.TODO,
        description: '',
        time: 6,
        difficulty: null,
      }
    }
  }, {
    name: 'with all optional fields',
    initial: {
      name: 'write a cute story about a maine coon',
      status: TaskStatus.DONE,
      description: 'the maine coon HAS to be pet by his owner at least 3 times in the story.',
      difficulty: 3,
      time: 11,
    },
    expected: {
      output: {
        name: 'write a cute story about a maine coon',
        status: TaskStatus.DONE,
        description: 'the maine coon HAS to be pet by his owner at least 3 times in the story.',
        difficulty: 3,
        time: 11,
      },
      fields: {
        name: 'write a cute story about a maine coon',
        status: TaskStatus.DONE,
        description: 'the maine coon HAS to be pet by his owner at least 3 times in the story.',
        difficulty: 3,
        time: 11,
      }
    }
  }
]

export type TaskFormSingleInvalidCase = {case: string, value: unknown, error: ValidationErrorKey}
export type TaskFormAllInvalidCases = Record<keyof TaskFormFields, TaskFormSingleInvalidCase[]>

/** Test cases for a numeric field that has a minimum (greater than 0) and a maximum. */
const getInvalidRangeCases = (min: number, max: number): TaskFormSingleInvalidCase[] => [
  { case: 'when equal to 0', value: 0, error: 'min' },
  { case: 'when barely more than 0 (Number.MIN_VALUE)', value: Number.MIN_VALUE, error: 'min' },
  { case: 'when just under the min', value: min - 1, error: 'min' },
  { case: 'when a lot less than the min', value: -Number.MAX_VALUE, error: 'min' },
  { case: 'when equal to -Infinity', value: -Infinity, error: 'min' },
  { case: 'when just over the max', value: max + 1, error: 'max' },
  { case: 'when a lot more than the max', value: Number.MAX_VALUE, error: 'max' },
  { case: 'when equal to Infinity', value: Infinity, error: 'max' },
]

/**
 * Test cases for an invalid form.
 */
export const TASK_FORM_INVALID_CASES: TaskFormAllInvalidCases = {
  name: [
    { case: 'when empty (required)', value: '', error: 'required' },
    { case: 'when null (required)', value: null, error: 'required' },
    { case: 'with 1 character (minLength 2)', value: 'a', error: 'minlength' },
    { case: 'with 256 characters (maxLength 255)', value: 'a'.repeat(256), error: 'maxlength' },
  ],
  description: [
    { case: 'with 2049 characters (maxLength 2048)', value: 'a'.repeat(2049), error: 'maxlength' },
  ],
  status: [
    { case: 'when null (required)', value: null, error: 'required' },
    { case: 'with a value that is not a TaskStatus (enumValidator)', value: 'NOT_A_STATUS', error: 'enumValidator' },
  ],
  difficulty: getInvalidRangeCases(TASK_MIN_DIFFICULTY, TASK_MAX_DIFFICULTY),
  time: getInvalidRangeCases(TASK_MIN_TIME_ESTIMATE, TASK_MAX_TIME_ESTIMATE),
}

export type TaskFormSingleValidCase = {case: string, value: unknown}
export type TaskFormAllValidCases = Record<keyof TaskFormFields, TaskFormSingleValidCase[]>

/**
 * Test cases for a valid form (edge cases too)
 */
export const TASK_FORM_VALID_CASES: TaskFormAllValidCases = {
  name: [
    { case: 'with 2 characters (minLength 2)', value: 'ab' },
    { case: 'with 255 characters (maxLength 255)', value: 'a'.repeat(255) },
  ],
  description: [
    { case: 'when empty (optional)', value: '' },
    { case: 'when null (optional)', value: null },
    { case: 'with 2048 characters (maxLength 2048)', value: 'a'.repeat(2048) },
  ],
  status: Object.values(TaskStatus)
    .map((status) => ({ case: `with the ${status} status`, value: status })),
  difficulty: [
    { case: 'when equal to the minimum', value: TASK_MIN_DIFFICULTY },
    { case: 'when equal to the maximum', value: TASK_MAX_DIFFICULTY },
    { case: 'when value is null', value: null }
  ],
  time: [
    { case: 'when equal to the minimum', value: TASK_MIN_TIME_ESTIMATE },
    { case: 'when equal to the maximum', value: TASK_MAX_TIME_ESTIMATE },
    { case: 'when value is null', value: null }
  ]
}

/**
 * Test cases for the buttons clearing an optional field.
 * "buttonWrapperTestId" is the "data-testid" of the element wrapping the button in the component's HTML
 */
export const TASK_FORM_CLEAR_BUTTON_CASES = [
  { field: 'difficulty', otherField: 'time', buttonWrapperTestId: 'input-difficulty-enable-button' },
  { field: 'time', otherField: 'difficulty', buttonWrapperTestId: 'input-time-estimate-enable-button' },
] as const

/**
 * Test cases for the labels displaying the value of an optional field.
 * "wrapperTestId" is the "data-testid" of the element wrapping the field in the component's HTML
 */
export const TASK_FORM_VALUE_LABEL_CASES = [
  { field: 'difficulty', labelName: 'Difficulty', wrapperTestId: 'input-difficulty', defaultMax: TASK_MAX_DIFFICULTY },
  { field: 'time', labelName: 'Time estimate', wrapperTestId: 'input-time-estimate', defaultMax: TASK_MAX_TIME_ESTIMATE },
] as const

/**
 * Dict matching the name of a field alongside his error display data-testid
 */
export const TASK_FORM_ERROR_TEST_ID_FIELD: Record<keyof TaskFormFields, string> = {
  name: 'input-name-error-display',
  description: 'input-description-error-display',
  status: 'input-status-error-display',
  difficulty: 'input-difficulty-error-display',
  time: 'input-time-error-display',
}
