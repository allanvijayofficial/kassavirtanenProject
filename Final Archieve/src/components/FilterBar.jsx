// Filter Bar Component - Advanced filtering and search

import React, { useState, useCallback, useRef } from 'react';
import '../styles/FilterBar.css';

const FilterBar = ({ filters, users, projects, onFilterChange }) => {
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const searchTimeoutRef = useRef(null);

  // Debounced search handler
  const handleSearchChange = useCallback((e) => {
    const value = e.target.value;
    setSearchInput(value);

    // Debounce search to avoid too many updates
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      onFilterChange({ search: value });
    }, 300);
  }, [onFilterChange]);

  const handleProjectChange = useCallback((e) => {
    const projectId = e.target.value || null;
    onFilterChange({ project: projectId });
  }, [onFilterChange]);

  const handleAssigneeChange = useCallback((e) => {
    const assignee = e.target.value || null;
    onFilterChange({ assignee });
  }, [onFilterChange]);

  const handleStatusChange = useCallback((e) => {
    onFilterChange({ status: e.target.value });
  }, [onFilterChange]);

  const handleTaskTypeChange = useCallback((e) => {
    onFilterChange({ taskType: e.target.value });
  }, [onFilterChange]);

  const handleClearFilters = useCallback(() => {
    setSearchInput('');
    onFilterChange({
      search: '',
      project: null,
      assignee: null,
      status: 'all',
      taskType: 'all'
    });
  }, [onFilterChange]);

  const hasActiveFilters = filters.project || filters.assignee ||
                          filters.status !== 'all' || filters.taskType !== 'all' ||
                          filters.search;

  return (
    <div className="filter-bar">
      <div className="filter-section">
        <input
          type="text"
          className="search-input"
          placeholder="Search tasks by title or description..."
          value={searchInput}
          onChange={handleSearchChange}
        />
      </div>

      <div className="filters-grid">
        <div className="filter-group">
          <label htmlFor="project-filter">Project:</label>
          <select
            id="project-filter"
            value={filters.project || ''}
            onChange={handleProjectChange}
            className="filter-select"
          >
            <option value="">All Projects</option>
            {projects.map(project => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="assignee-filter">Assignee:</label>
          <select
            id="assignee-filter"
            value={filters.assignee || ''}
            onChange={handleAssigneeChange}
            className="filter-select"
          >
            <option value="">All Assignees</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="status-filter">Status:</label>
          <select
            id="status-filter"
            value={filters.status}
            onChange={handleStatusChange}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="tasktype-filter">Task Type:</label>
          <select
            id="tasktype-filter"
            value={filters.taskType}
            onChange={handleTaskTypeChange}
            className="filter-select"
          >
            <option value="all">All Types</option>
            <option value="Bug">Bug</option>
            <option value="Feature">Feature</option>
            <option value="Enhancement">Enhancement</option>
            <option value="Research">Research</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <button
          className="clear-filters-btn"
          onClick={handleClearFilters}
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
};

export default FilterBar;
