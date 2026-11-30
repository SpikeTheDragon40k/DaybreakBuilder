/** Shared constants for the SRD 5.2.1 content pack (2024 rules). */
export const SOURCE = "System Reference Document 5.2.1";
export const SOURCE_ID = "ID_WOTC_SOURCE_SYSTEM_REFERENCE_DOCUMENT_5_2_1";

export const LICENSE =
  "This work includes material from the System Reference Document 5.2.1 (\"SRD 5.2.1\") by Wizards of the Coast LLC, " +
  "available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 " +
  "International License (https://creativecommons.org/licenses/by/4.0/legalcode). Text has been condensed and adapted for this application.";

export const FILE_INFO = (title, description) => ({
  title,
  description,
  author: "DaybreakBuilder contributors (SRD 5.2.1 content by Wizards of the Coast, CC-BY-4.0)",
  authorUrl: "https://github.com/SpikeTheDragon40k/DaybreakBuilder",
  license: LICENSE,
});
