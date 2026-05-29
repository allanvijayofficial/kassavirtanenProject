// Dynamic Task Form Component with React Hook Form

import React, { useEffect, useCallback, useMemo } from 'react';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { saveFormData, clearFormData } from '../store/actions/uiActions';
import '../styles/TaskForm.css';

const AUTOSAVE_STORAGE_KEY = 'taskForm:draft';
const AUTOSAVE_INTERVAL_MS = 5000;

const TaskForm = ({
  mode = 'create',
  task = null,
  users = [],
  projects = [],
  onSubmit,
  onClose,
  loading = false
}) => {
  const dispatch = useDispatch();

  // Restore draft for create mode from localStorage. Edit mode always
  // hydrates from the task being edited (drafts only apply to new tasks).
  const restoredDraft = useMemo(() => {
    if (mode !== 'create') return null;
    try {
      const raw = window.localStorage.getItem(AUTOSAVE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [mode]);

  // Initialize form with default values
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
    reset,
    getValues
  } = useForm({
    mode: 'onChange',
    defaultValues: mode === 'edit' && task ? {
      title: task.title,
      description: task.description || '',
      taskType: task.taskType || 'Feature',
      priority: task.priority || 'Medium',
      status: task.status || 'Todo',
      projectId: task.projectId || '',
      assigneeId: task.assigneeId || '',
      dueDate: task.dueDate || '',
      subtasks: task.subtasks || [],
      // Bug-specific
      severity: task.severity || 'Low',
      stepsToReproduce: task.stepsToReproduce || '',
      // Feature-specific
      businessValue: task.businessValue || '',
      acceptanceCriteria: task.acceptanceCriteria || [],
      // Enhancement-specific
      currentBehavior: task.currentBehavior || '',
      proposedBehavior: task.proposedBehavior || '',
      // Research-specific
      researchQuestions: task.researchQuestions || [],
      expectedOutcomes: task.expectedOutcomes || ''
    } : {
      title: '',
      description: '',
      taskType: 'Feature',
      priority: 'Medium',
      status: 'Todo',
      projectId: '',
      assigneeId: '',
      dueDate: '',
      subtasks: [{ title: '', completed: false }],
      severity: 'Low',
      stepsToReproduce: '',
      businessValue: '',
      acceptanceCriteria: [''],
      currentBehavior: '',
      proposedBehavior: '',
      researchQuestions: [''],
      expectedOutcomes: '',
      ...(restoredDraft || {})
    }
  });

  // Manage subtasks array
  const { fields: subtaskFields, append: appendSubtask, remove: removeSubtask } = useFieldArray({
    control,
    name: 'subtasks'
  });

  // Manage acceptance criteria array
  const { fields: criteriaFields, append: appendCriteria, remove: removeCriteria } = useFieldArray({
    control,
    name: 'acceptanceCriteria'
  });

  // Manage research questions array
  const { fields: questionsFields, append: appendQuestion, remove: removeQuestion } = useFieldArray({
    control,
    name: 'researchQuestions'
  });

  // Watch for changes
  const taskType = useWatch({ control, name: 'taskType' });
  const projectId = useWatch({ control, name: 'projectId' });

  // Filter assignees to users on the selected project.
  // No project selected → show everyone.
  const availableUsers = useMemo(() => {
    if (!projectId) return users;
    return users.filter(u =>
      Array.isArray(u.projectIds) ? u.projectIds.includes(projectId) : true
    );
  }, [projectId, users]);

  // Auto-save draft every 5s to localStorage (create mode only).
  // Drafts let users recover work after a page reload.
  useEffect(() => {
    if (mode !== 'create') return undefined;
    const id = setInterval(() => {
      const data = getValues();
      try {
        window.localStorage.setItem(AUTOSAVE_STORAGE_KEY, JSON.stringify(data));
        dispatch(saveFormData(data));
      } catch {
        // localStorage may be full or blocked — non-fatal
      }
    }, AUTOSAVE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [mode, getValues, dispatch]);

  const clearDraft = useCallback(() => {
    try {
      window.localStorage.removeItem(AUTOSAVE_STORAGE_KEY);
    } catch {
      // ignore
    }
    dispatch(clearFormData());
  }, [dispatch]);

  // Handle form submission
  const handleFormSubmit = useCallback((data) => {
    // Only include task-type specific fields
    const submitData = {
      title: data.title,
      description: data.description,
      taskType: data.taskType,
      priority: data.priority,
      status: data.status,
      projectId: data.projectId,
      assigneeId: data.assigneeId,
      dueDate: data.dueDate,
      subtasks: data.subtasks.filter(st => st.title)
    };

    // Add task-type specific fields
    if (data.taskType === 'Bug') {
      submitData.severity = data.severity;
      submitData.stepsToReproduce = data.stepsToReproduce;
    } else if (data.taskType === 'Feature') {
      submitData.businessValue = data.businessValue;
      submitData.acceptanceCriteria = data.acceptanceCriteria.filter(c => c);
    } else if (data.taskType === 'Enhancement') {
      submitData.currentBehavior = data.currentBehavior;
      submitData.proposedBehavior = data.proposedBehavior;
    } else if (data.taskType === 'Research') {
      submitData.researchQuestions = data.researchQuestions.filter(q => q);
      submitData.expectedOutcomes = data.expectedOutcomes;
    }

    onSubmit(submitData);
    clearDraft();
  }, [onSubmit, clearDraft]);

  const handleClose = useCallback(() => {
    reset();
    clearDraft();
    onClose();
  }, [reset, clearDraft, onClose]);

  return (
    <div className="task-form-overlay">
      <div className="task-form-modal">
        <div className="form-header">
          <h2>{mode === 'create' ? 'Create New Task' : 'Edit Task'}</h2>
          <button
            className="close-btn"
            onClick={handleClose}
            type="button"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="form-body">
          {/* Basic Fields */}
          <div className="form-section">
            <h3>Basic Information</h3>

            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                type="text"
                placeholder="Enter task title"
                {...register('title', {
                  required: 'Title is required',
                  minLength: { value: 3, message: 'Title must be at least 3 characters' }
                })}
                className={errors.title ? 'input-error' : ''}
              />
              {errors.title && <span className="error-text">{errors.title.message}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="taskType">Task Type *</label>
                <select
                  id="taskType"
                  {...register('taskType')}
                >
                  <option value="Bug">Bug</option>
                  <option value="Feature">Feature</option>
                  <option value="Enhancement">Enhancement</option>
                  <option value="Research">Research</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="priority">Priority *</label>
                <select
                  id="priority"
                  {...register('priority')}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  {...register('status')}
                >
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="projectId">Project</label>
                <select
                  id="projectId"
                  {...register('projectId')}
                >
                  <option value="">Select Project</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="assigneeId">Assignee</label>
                <select
                  id="assigneeId"
                  {...register('assigneeId')}
                >
                  <option value="">Unassigned</option>
                  {availableUsers.map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="dueDate">Due Date</label>
                <input
                  id="dueDate"
                  type="date"
                  {...register('dueDate')}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                placeholder="Enter task description"
                rows="4"
                {...register('description', {
                  maxLength: { value: 500, message: 'Description must be less than 500 characters' }
                })}
                className={errors.description ? 'input-error' : ''}
              />
              {errors.description && <span className="error-text">{errors.description.message}</span>}
            </div>
          </div>

          {/* Dynamic Fields */}
          <div className="form-section dynamic-fields">
            <h3>{taskType} Specific Fields</h3>

            {taskType === 'Bug' && (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="severity">Severity</label>
                    <select id="severity" {...register('severity')}>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="stepsToReproduce">Steps to Reproduce</label>
                  <textarea
                    id="stepsToReproduce"
                    placeholder="List the steps to reproduce this bug"
                    rows="3"
                    {...register('stepsToReproduce')}
                  />
                </div>
              </>
            )}

            {taskType === 'Feature' && (
              <>
                <div className="form-group">
                  <label htmlFor="businessValue">Business Value</label>
                  <textarea
                    id="businessValue"
                    placeholder="Explain the business value of this feature"
                    rows="3"
                    {...register('businessValue')}
                  />
                </div>
                <div className="form-group">
                  <label>Acceptance Criteria</label>
                  {criteriaFields.map((field, index) => (
                    <div key={field.id} className="field-array-item">
                      <input
                        type="text"
                        placeholder={`Criterion ${index + 1}`}
                        {...register(`acceptanceCriteria.${index}`)}
                      />
                      <button
                        type="button"
                        onClick={() => removeCriteria(index)}
                        className="remove-btn"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => appendCriteria('')}
                    className="add-btn"
                  >
                    + Add Criterion
                  </button>
                </div>
              </>
            )}

            {taskType === 'Enhancement' && (
              <>
                <div className="form-group">
                  <label htmlFor="currentBehavior">Current Behavior</label>
                  <textarea
                    id="currentBehavior"
                    placeholder="Describe current behavior"
                    rows="3"
                    {...register('currentBehavior')}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="proposedBehavior">Proposed Behavior</label>
                  <textarea
                    id="proposedBehavior"
                    placeholder="Describe proposed behavior"
                    rows="3"
                    {...register('proposedBehavior')}
                  />
                </div>
              </>
            )}

            {taskType === 'Research' && (
              <>
                <div className="form-group">
                  <label>Research Questions</label>
                  {questionsFields.map((field, index) => (
                    <div key={field.id} className="field-array-item">
                      <input
                        type="text"
                        placeholder={`Question ${index + 1}`}
                        {...register(`researchQuestions.${index}`)}
                      />
                      <button
                        type="button"
                        onClick={() => removeQuestion(index)}
                        className="remove-btn"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => appendQuestion('')}
                    className="add-btn"
                  >
                    + Add Question
                  </button>
                </div>
                <div className="form-group">
                  <label htmlFor="expectedOutcomes">Expected Outcomes</label>
                  <textarea
                    id="expectedOutcomes"
                    placeholder="Describe expected outcomes"
                    rows="3"
                    {...register('expectedOutcomes')}
                  />
                </div>
              </>
            )}
          </div>

          {/* Subtasks */}
          <div className="form-section">
            <h3>Subtasks</h3>
            {subtaskFields.map((field, index) => (
              <div key={field.id} className="field-array-item">
                <input
                  type="text"
                  placeholder={`Subtask ${index + 1}`}
                  {...register(`subtasks.${index}.title`)}
                />
                <label className="checkbox">
                  <input
                    type="checkbox"
                    {...register(`subtasks.${index}.completed`)}
                  />
                  Completed
                </label>
                <button
                  type="button"
                  onClick={() => removeSubtask(index)}
                  className="remove-btn"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => appendSubtask({ title: '', completed: false })}
              className="add-btn"
            >
              + Add Subtask
            </button>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              onClick={handleClose}
              className="btn-cancel"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !isValid}
              className="btn-submit"
            >
              {loading ? 'Saving...' : mode === 'create' ? 'Create Task' : 'Update Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
