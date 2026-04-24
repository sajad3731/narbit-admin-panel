export interface MappedDisableTwoFA_Input {
  id: string;
  desc: string;
  file?: File | null;
}

export const mapDisableTwoFA_Input = (input: MappedDisableTwoFA_Input) => ({
  userUuid: input.id,
  description: input.desc,
  file: input.file,
});
