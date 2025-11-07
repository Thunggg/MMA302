export const APP_CONFIG = {
  storageKey: "APP_ITEMS",
  entity: {
    singularLabel: "Fitness",
    pluralLabel: "Fitness",
  },
  statusFieldKey: "completed", //Truong boolean
  idFieldKey: "id", // Truong id
  fields: [
    // date
    {
      key: "date",
      label: "Date",
      type: "date",
      required: true,
      list: true,
      editable: true,
      placeholder: "YYYY-MM-DD",
      trim: true,
    },
    // exerciseName
    {
      key: "exerciseName",
      label: "Exercise Name",
      type: "string",
      required: true,
      list: true,
      editable: true,
      placeholder: "Exercise Name",
    },
    // type
    {
      key: "type",
      label: "Type",
      type: "string",
      required: true,
      list: true,
      editable: true,
      placeholder: "Type",
    },
    // rating
    {
      key: "duration",
      label: "Duration",
      type: "number",
      required: true,
      list: true,
      editable: true,
      placeholder: "Duration (minutes)",
    },
    // Calories
    {
      key: "calories",
      label: "Calories",
      type: "number",
      required: true,
      list: true,
      editable: true,
    },
    // Completed
    {
      key: "completed",
      label: "Completed",
      type: "boolean",
      required: true,
      list: true,
      editable: true,
    },
    // notes
    {
      key: "notes",
      label: "Notes",
      type: "string",
      required: true,
      list: true,
      editable: true,
    },
    // rating
    {
      key: "rating",
      label: "Rating (1-5)",
      type: "number",
      required: true,
      list: true,
      editable: true,
      placeholder: "Rating (1-5)",
      min: 1,
      max: 5,
    },
  ],
};
