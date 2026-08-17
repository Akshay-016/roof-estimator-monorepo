import { useEffect, useState } from "react";
import {
  getAdminConfig,
  getAdminLeads,
  updateAdminConfig,
} from "../services/api";

const OwnerDashboard = ({ token, onLogout }) => {
  const [config, setConfig] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showAnswers, setShowAnswers] = useState({});

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");
        setSuccessMessage("");

        const [configResult, leadsResult] = await Promise.all([
          getAdminConfig(token),
          getAdminLeads(token),
        ]);

        // getAdminConfig already returns data.data
        setConfig(configResult);

        // getAdminLeads returns the complete response object
        setLeads(leadsResult.data || []);
      } catch (err) {
        setError(err.message || "Unable to load owner dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [token]);

  const handleBusinessChange = (field, value) => {
    setConfig((previousConfig) => ({
      ...previousConfig,
      business: {
        ...previousConfig.business,
        [field]: value,
      },
    }));
  };

  const handleModifierChange = (field, value) => {
    setConfig((previousConfig) => ({
      ...previousConfig,
      modifiers: {
        ...previousConfig.modifiers,
        [field]: value === "" ? "" : Number(value),
      },
    }));
  };

  const handleQuestionChange = (questionIndex, field, value) => {
    setConfig((previousConfig) => {
      const updatedQuestions = [...previousConfig.questions];

      updatedQuestions[questionIndex] = {
        ...updatedQuestions[questionIndex],
        [field]:
          field === "required" || field === "active"
            ? value
            : value,
      };

      return {
        ...previousConfig,
        questions: updatedQuestions,
      };
    });
  };

  const handleNumberQuestionChange = (questionIndex, field, value) => {
    setConfig((previousConfig) => {
      const updatedQuestions = [...previousConfig.questions];

      updatedQuestions[questionIndex] = {
        ...updatedQuestions[questionIndex],
        [field]: value === "" ? undefined : Number(value),
      };

      return {
        ...previousConfig,
        questions: updatedQuestions,
      };
    });
  };

  const handleOptionChange = (
    questionIndex,
    optionIndex,
    field,
    value
  ) => {
    setConfig((previousConfig) => {
      const updatedQuestions = [...previousConfig.questions];

      const updatedOptions = [
        ...(updatedQuestions[questionIndex].options || []),
      ];

      updatedOptions[optionIndex] = {
        ...updatedOptions[optionIndex],
        [field]:
          field === "label" || field === "value"
            ? value
            : value === ""
              ? undefined
              : Number(value),
      };

      updatedQuestions[questionIndex] = {
        ...updatedQuestions[questionIndex],
        options: updatedOptions,
      };

      return {
        ...previousConfig,
        questions: updatedQuestions,
      };
    });
  };

  const handleSaveChanges = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const configData = {
        business: config.business,
        questions: config.questions,
        modifiers: config.modifiers,
      };

      const result = await updateAdminConfig(token, configData);

      // Backend returns the updated configuration in result.data
      setConfig(result.data);

      setSuccessMessage(
        `Configuration saved successfully. Version is now ${result.data.config_version}.`
      );
    } catch (err) {
      setError(err.message || "Unable to save configuration changes");
    } finally {
      setSaving(false);
    }
  };

  const toggleAnswers = (leadId) => {
    setShowAnswers((previousState) => ({
      ...previousState,
      [leadId]: !previousState[leadId],
    }));
  };

  const formatSubmittedDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleString();
  };

  if (loading) {
    return <p>Loading owner dashboard...</p>;
  }

  if (error && !config) {
    return (
      <section>
        <h1>Owner Dashboard</h1>
        <p>{error}</p>

        <button type="button" onClick={onLogout}>
          Logout
        </button>
      </section>
    );
  }

  return (
    <section>
      <h1>Owner Dashboard</h1>

      <button type="button" onClick={onLogout}>
        Logout
      </button>

      <hr />

      <section>
        <h2>Configuration Editor</h2>

        {config ? (
          <>
            <p>
              <strong>Current Configuration Version:</strong>{" "}
              {config.config_version}
            </p>

            <h3>Business Information</h3>

            <div>
              <label htmlFor="business-name">Business Name</label>
              <input
                id="business-name"
                type="text"
                value={config.business?.name || ""}
                onChange={(event) =>
                  handleBusinessChange("name", event.target.value)
                }
              />
            </div>

            <div>
              <label htmlFor="business-region">Region</label>
              <input
                id="business-region"
                type="text"
                value={config.business?.region || ""}
                onChange={(event) =>
                  handleBusinessChange("region", event.target.value)
                }
              />
            </div>

            <div>
              <label htmlFor="business-currency">Currency</label>
              <input
                id="business-currency"
                type="text"
                value={config.business?.currency || ""}
                onChange={(event) =>
                  handleBusinessChange("currency", event.target.value)
                }
              />
            </div>

            <hr />

            <h3>Estimator Questions</h3>

            {config.questions?.map((question, questionIndex) => (
              <section key={question.key}>
                <h4>{question.key}</h4>

                <div>
                  <label htmlFor={`question-label-${questionIndex}`}>
                    Question Label
                  </label>

                  <input
                    id={`question-label-${questionIndex}`}
                    type="text"
                    value={question.label || ""}
                    onChange={(event) =>
                      handleQuestionChange(
                        questionIndex,
                        "label",
                        event.target.value
                      )
                    }
                  />
                </div>

                <div>
                  <label>
                    <input
                      type="checkbox"
                      checked={question.active === true}
                      onChange={(event) =>
                        handleQuestionChange(
                          questionIndex,
                          "active",
                          event.target.checked
                        )
                      }
                    />
                    Active
                  </label>
                </div>

                {question.type === "number" && (
                  <>
                    <div>
                      <label htmlFor={`question-min-${questionIndex}`}>
                        Minimum
                      </label>

                      <input
                        id={`question-min-${questionIndex}`}
                        type="number"
                        value={question.min ?? ""}
                        onChange={(event) =>
                          handleNumberQuestionChange(
                            questionIndex,
                            "min",
                            event.target.value
                          )
                        }
                      />
                    </div>

                    <div>
                      <label htmlFor={`question-max-${questionIndex}`}>
                        Maximum
                      </label>

                      <input
                        id={`question-max-${questionIndex}`}
                        type="number"
                        value={question.max ?? ""}
                        onChange={(event) =>
                          handleNumberQuestionChange(
                            questionIndex,
                            "max",
                            event.target.value
                          )
                        }
                      />
                    </div>
                  </>
                )}

                {question.options &&
                  question.options.length > 0 && (
                    <>
                      <h4>Options</h4>

                      {question.options.map((option, optionIndex) => (
                        <div
                          key={`${question.key}-${option.value}-${optionIndex}`}
                        >
                          <p>
                            <strong>{option.label}</strong>
                          </p>

                          <div>
                            <label
                              htmlFor={`option-label-${questionIndex}-${optionIndex}`}
                            >
                              Option Label
                            </label>

                            <input
                              id={`option-label-${questionIndex}-${optionIndex}`}
                              type="text"
                              value={option.label || ""}
                              onChange={(event) =>
                                handleOptionChange(
                                  questionIndex,
                                  optionIndex,
                                  "label",
                                  event.target.value
                                )
                              }
                            />
                          </div>

                          {Object.prototype.hasOwnProperty.call(
                            option,
                            "rate_per_sqft"
                          ) && (
                            <div>
                              <label
                                htmlFor={`rate-${questionIndex}-${optionIndex}`}
                              >
                                Rate Per Sq Ft
                              </label>

                              <input
                                id={`rate-${questionIndex}-${optionIndex}`}
                                type="number"
                                step="0.01"
                                value={option.rate_per_sqft ?? ""}
                                onChange={(event) =>
                                  handleOptionChange(
                                    questionIndex,
                                    optionIndex,
                                    "rate_per_sqft",
                                    event.target.value
                                  )
                                }
                              />
                            </div>
                          )}

                          {Object.prototype.hasOwnProperty.call(
                            option,
                            "multiplier"
                          ) && (
                            <div>
                              <label
                                htmlFor={`multiplier-${questionIndex}-${optionIndex}`}
                              >
                                Multiplier
                              </label>

                              <input
                                id={`multiplier-${questionIndex}-${optionIndex}`}
                                type="number"
                                step="0.01"
                                value={option.multiplier ?? ""}
                                onChange={(event) =>
                                  handleOptionChange(
                                    questionIndex,
                                    optionIndex,
                                    "multiplier",
                                    event.target.value
                                  )
                                }
                              />
                            </div>
                          )}

                          {Object.prototype.hasOwnProperty.call(
                            option,
                            "tear_off_per_sqft"
                          ) && (
                            <div>
                              <label
                                htmlFor={`tearoff-${questionIndex}-${optionIndex}`}
                              >
                                Tear Off Per Sq Ft
                              </label>

                              <input
                                id={`tearoff-${questionIndex}-${optionIndex}`}
                                type="number"
                                step="0.01"
                                value={option.tear_off_per_sqft ?? ""}
                                onChange={(event) =>
                                  handleOptionChange(
                                    questionIndex,
                                    optionIndex,
                                    "tear_off_per_sqft",
                                    event.target.value
                                  )
                                }
                              />
                            </div>
                          )}

                          <hr />
                        </div>
                      ))}
                    </>
                  )}

                <hr />
              </section>
            ))}

            <h3>Pricing Modifiers</h3>

            <div>
              <label htmlFor="waste-factor">Waste Factor</label>

              <input
                id="waste-factor"
                type="number"
                step="0.01"
                value={config.modifiers?.waste_factor ?? ""}
                onChange={(event) =>
                  handleModifierChange(
                    "waste_factor",
                    event.target.value
                  )
                }
              />
            </div>

            <div>
              <label htmlFor="permit-flat-fee">Permit Flat Fee</label>

              <input
                id="permit-flat-fee"
                type="number"
                step="0.01"
                value={config.modifiers?.permit_flat_fee ?? ""}
                onChange={(event) =>
                  handleModifierChange(
                    "permit_flat_fee",
                    event.target.value
                  )
                }
              />
            </div>

            <div>
              <label htmlFor="range-spread-pct">Range Spread Percentage</label>

              <input
                id="range-spread-pct"
                type="number"
                step="0.01"
                value={config.modifiers?.range_spread_pct ?? ""}
                onChange={(event) =>
                  handleModifierChange(
                    "range_spread_pct",
                    event.target.value
                  )
                }
              />
            </div>

            <br />

            <button
              type="button"
              onClick={handleSaveChanges}
              disabled={saving}
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

            {successMessage && <p>{successMessage}</p>}

            {error && <p>{error}</p>}
          </>
        ) : (
          <p>Configuration is unavailable.</p>
        )}
      </section>

      <hr />

      <section>
        <h2>Captured Leads</h2>

        <p>Total Leads: {leads.length}</p>

        {leads.length === 0 ? (
          <p>No leads captured yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Low Estimate</th>
                <th>High Estimate</th>
                <th>Config Version</th>
                <th>Submitted Date</th>
                <th>Answers</th>
              </tr>
            </thead>

            <tbody>
              {leads.map((lead) => (
                <tr key={lead._id}>
                  <td>{lead.name}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.email}</td>
                  <td>
                    {config?.business?.currency || "USD"}{" "}
                    {lead.estimate_low?.toLocaleString()}
                  </td>
                  <td>
                    {config?.business?.currency || "USD"}{" "}
                    {lead.estimate_high?.toLocaleString()}
                  </td>
                  <td>{lead.config_version}</td>
                  <td>
                    {formatSubmittedDate(
                      lead.captured_at || lead.createdAt
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => toggleAnswers(lead._id)}
                    >
                      {showAnswers[lead._id]
                        ? "Hide Answers"
                        : "View Answers"}
                    </button>

                    {showAnswers[lead._id] && (
                      <ul>
                        {Object.entries(lead.answers || {}).map(
                          ([key, value]) => (
                            <li key={key}>
                              {key}: {String(value)}
                            </li>
                          )
                        )}
                      </ul>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </section>
  );
};

export default OwnerDashboard;