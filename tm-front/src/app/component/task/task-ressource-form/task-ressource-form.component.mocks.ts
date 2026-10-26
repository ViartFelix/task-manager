import {
  TaskRessourceFormComponent,
  TaskRessourceFormInputPayload, TaskRessourceFormPayload,
} from "./task-ressource-form.component";
import {TaskStatus} from "../../../core/enum/model/task-status";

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
  status: 'input-status-target'
}

/**
 * What the default values of the form should be
 * Key is the name of the form control
 * Value is what its' default value should be
 */
export const DEFAULT_FIELDS_VALUES_DICT: Record<keyof TaskFormFields, any> = {
  name: '',
  description: '',
  status: TaskStatus.TODO
}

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
        description: ''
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
        description: 'I am a description, hello !'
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
        description: ''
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
        description: ''
      }
    }
  }
]
