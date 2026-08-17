import { useEffect, useState } from "react";
import { getConfig, createEstimate } from "../../../services/api";

const DynamicEstimator = () => {
  const [config, setConfig] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [estimate, setEstimate] = useState(null);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
  });

  useEffect(() => {
    const loadConfig = async () => {
      try {
        setLoading(true);
        setError("");

        const configData = await getConfig();

        setConfig(configData);

        const initialAnswers = {};

        configData.questions
          .filter((question) => question.active)
          .forEach((question) => {
            initialAnswers[question.key] = "";
          });

        setAnswers(initialAnswers);
      } catch (err) {
        setError(err.message || "Unable to load estimator configuration");
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, []);

  const handleAnswerChange = (key, value) => {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [key]: value,
    }));
  };

  const handleCustomerChange = (event) => {
    const { name, value } = event.target;

    setCustomer((previousCustomer) => ({
      ...previousCustomer,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setEstimate(null);

      const formattedAnswers = { ...answers };

      config.questions.forEach((question) => {
        if (question.type === "number") {
          formattedAnswers[question.key] = Number(
            formattedAnswers[question.key]
          );
        }
      });

      const estimateData = {
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        answers: formattedAnswers,
      };

      const result = await createEstimate(estimateData);

      setEstimate(result.data);
    } catch (err) {
      setError(err.message || "Unable to calculate estimate");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p>Loading estimator...</p>;
  }

  if (error && !config) {
    return <p>{error}</p>;
  }

  if (!config) {
    return <p>Configuration is unavailable.</p>;
  }

  const activeQuestions = config.questions.filter(
    (question) => question.active
  );

  return (
    <section>
      <h1>{config.business.name}</h1>
      <p>
        Get a roofing estimate for {config.business.region}.
      </p>

      <form onSubmit={handleSubmit}>
        {activeQuestions.map((question) => (
          <div key={question.key}>
            <label htmlFor={question.key}>
              {question.label}
              {question.required ? " *" : ""}
            </label>

            {question.type === "number" && (
              <input
                id={question.key}
                type="number"
                value={answers[question.key] || ""}
                min={question.min}
                max={question.max}
                required={question.required}
                onChange={(event) =>
                  handleAnswerChange(question.key, event.target.value)
                }
              />
            )}

            {question.type === "select" && (
              <select
                id={question.key}
                value={answers[question.key] || ""}
                required={question.required}
                onChange={(event) =>
                  handleAnswerChange(question.key, event.target.value)
                }
              >
                <option value="">Select an option</option>

                {question.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}

            {question.unit && <small>{question.unit}</small>}
          </div>
        ))}

        <h2>Your Contact Details</h2>

        <div>
          <label htmlFor="name">Name *</label>
          <input
            id="name"
            name="name"
            type="text"
            value={customer.name}
            required
            onChange={handleCustomerChange}
          />
        </div>

        <div>
          <label htmlFor="phone">Phone *</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={customer.phone}
            required
            onChange={handleCustomerChange}
          />
        </div>

        <div>
          <label htmlFor="email">Email *</label>
          <input
            id="email"
            name="email"
            type="email"
            value={customer.email}
            required
            onChange={handleCustomerChange}
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? "Calculating..." : "Get My Estimate"}
        </button>
      </form>

      {error && <p>{error}</p>}

      {estimate && (
        <section>
          <h2>Your Estimated Roofing Cost</h2>

          <p>
            Low Estimate: {config.business.currency}{" "}
            {estimate.estimate_low?.toLocaleString()}
          </p>

          <p>
            High Estimate: {config.business.currency}{" "}
            {estimate.estimate_high?.toLocaleString()}
          </p>
        </section>
      )}
    </section>
  );
};

export default DynamicEstimator;