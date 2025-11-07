export const validateFields = (data, schema) => {
  const errors = {};
  const normalizedData = {};

  Object.keys(schema).forEach((field) => {
    const rules = schema[field] || {};
    const rawValue = data[field];
    const value = rules.trim && typeof rawValue === "string" ? rawValue.trim() : rawValue;
    normalizedData[field] = value;

    if (rules.required) {
      const empty =
        value === undefined ||
        value === null ||
        (typeof value === "string" && value.length === 0);
      if (empty) {
        errors[field] = "required";
        return;
      }
    }

    if (rules.type === "number") {
      const n = Number(value);
      if (Number.isNaN(n)) {
        errors[field] = "type:number";
        return;
      }
      if (typeof rules.min === "number" && n < rules.min) {
        errors[field] = `min:${rules.min}`;
        return;
      }
      if (typeof rules.max === "number" && n > rules.max) {
        errors[field] = `max:${rules.max}`;
        return;
      }
    }

    // Date type: expects "YYYY-MM-DD" and validates real calendar dates
    if (rules.type === "date") {
      const str = typeof value === "string" ? value : String(value ?? "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
        errors[field] = "date";
        return;
      }
      const [yStr, mStr, dStr] = str.split("-");
      const y = Number(yStr);
      const m = Number(mStr);
      const d = Number(dStr);
      if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) {
        errors[field] = "date";
        return;
      }
      const dt = new Date(Date.UTC(y, m - 1, d));
      const valid =
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() + 1 === m &&
        dt.getUTCDate() === d;
      if (!valid) {
        errors[field] = "date";
        return;
      }
      if (typeof rules.minDate === "string") {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(rules.minDate)) {
          errors[field] = "date";
          return;
        }
        const [minY, minM, minD] = rules.minDate.split("-").map((t) => Number(t));
        const min = Date.UTC(minY, minM - 1, minD);
        if (Date.UTC(y, m - 1, d) < min) {
          errors[field] = `minDate:${rules.minDate}`;
          return;
        }
      }
      if (typeof rules.maxDate === "string") {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(rules.maxDate)) {
          errors[field] = "date";
          return;
        }
        const [maxY, maxM, maxD] = rules.maxDate.split("-").map((t) => Number(t));
        const max = Date.UTC(maxY, maxM - 1, maxD);
        if (Date.UTC(y, m - 1, d) > max) {
          errors[field] = `maxDate:${rules.maxDate}`;
          return;
        }
      }
    }

    if (rules.type === "string" && typeof value === "string") {
      if (typeof rules.minLength === "number" && value.length < rules.minLength) {
        errors[field] = `minLength:${rules.minLength}`;
        return;
      }
      if (typeof rules.maxLength === "number" && value.length > rules.maxLength) {
        errors[field] = `maxLength:${rules.maxLength}`;
        return;
      }
      if (rules.pattern instanceof RegExp && !rules.pattern.test(value)) {
        errors[field] = "pattern";
        return;
      }
    }

    if (typeof rules.custom === "function") {
      const res = rules.custom(value, normalizedData);
      if (!res || res.valid === false) {
        errors[field] = res && typeof res.message === "string" ? res.message : "custom";
      }
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};


