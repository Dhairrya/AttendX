import React, { createContext, useContext, useState, useEffect } from 'react';

const CourseContext = createContext();

export const CourseProvider = ({ children }) => {
  const [classesList, setClassesList] = useState([]);

  useEffect(() => {
    fetch('/api/classes', {
      headers: { Authorization: `Bearer ${localStorage.getItem('attendx_token')}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.classes && Array.isArray(data.classes)) {
          const mapped = data.classes.map((c, i) => ({
            id: c.id || `cls_${i}`,
            code: c.subjectCode || c.code || 'CS-101',
            name: c.name,
            dept: c.department || 'General',
            semester: c.semester || '1st Semester',
            teacher: c.instructor || 'Unassigned',
            room: c.room || 'TBD',
            time: c.time || 'TBD',
            enrolled: c.enrolledTotal || 0
          }));
          setClassesList(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const addClassItem = (newSubj) => {
    const newClassObj = {
      id: newSubj.id || `cls_${Date.now()}`,
      code: newSubj.code || `CS-${Math.floor(100 + Math.random() * 900)}`,
      name: newSubj.name,
      dept: newSubj.department || 'Computer Science',
      semester: newSubj.semester || '1st Semester',
      teacher: newSubj.instructor || 'Faculty Instructor',
      room: newSubj.room || 'Room TBD',
      time: newSubj.timeSlot || 'Time TBD',
      enrolled: newSubj.enrolledTotal || 0
    };

    setClassesList(prev => [newClassObj, ...prev]);
  };

  const deleteClassItem = async (classId) => {
    setClassesList(prev => prev.filter(c => c.id !== classId && c.code !== classId));

    try {
      const token = localStorage.getItem('attendx_token');
      await fetch(`/api/classes/${classId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.warn('API delete call handled:', err);
    }
  };

  return (
    <CourseContext.Provider value={{ classesList, addClassItem, deleteClassItem }}>
      {children}
    </CourseContext.Provider>
  );
};

export const useCourses = () => useContext(CourseContext);
